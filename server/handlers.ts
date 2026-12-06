import { isEmailConfigured, sendViaWeb3Forms } from './emailService';
import {
  createWish,
  detectPersistenceMode,
  listWishes,
  markWishEmailDelivered,
  recordFeedbackSubmission,
} from './wishStore';

export interface HandlerResponse<T = unknown> {
  status: number;
  body: T;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function cleanMultilineText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

function parsePositiveInt(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(9999, Math.floor(num));
}

export async function handleHealth(): Promise<HandlerResponse> {
  const persistence = detectPersistenceMode();
  return {
    status: 200,
    body: {
      ok: true,
      runtime: process.env.VERCEL === '1' ? 'vercel-serverless' : 'node-express',
      persistenceMode: persistence.mode,
      isPermanentWishStorage: persistence.isPermanent,
      emailConfigured: isEmailConfigured(),
    },
  };
}

export async function handleGetWishes(): Promise<HandlerResponse> {
  try {
    const result = await listWishes();
    return {
      status: 200,
      body: {
        success: true,
        ...result,
      },
    };
  } catch (error) {
    return {
      status: 500,
      body: {
        success: false,
        wishes: [],
        error:
          error instanceof Error ? error.message : 'Unable to load wishes from database.',
      },
    };
  }
}

export async function handleCreateWish(rawBody: unknown): Promise<HandlerResponse> {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const wishText = cleanMultilineText(body.wishText, 500);
  const category = cleanText(body.category, 60) || 'Birthday Sky Wish';
  const journeyRound = parsePositiveInt(body.journeyRound, 1);
  const clientSubmissionNumber = parsePositiveInt(body.submissionNumber, 1);
  const clientTotalSubmissions = parsePositiveInt(body.totalSubmissions, clientSubmissionNumber);

  if (wishText.length < 2) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Please write at least a couple of characters for your wish.',
      },
    };
  }

  let saveResult;
  try {
    saveResult = await createWish(wishText);
  } catch (error) {
    return {
      status: 500,
      body: {
        success: false,
        saved: false,
        emailDelivered: false,
        error:
          error instanceof Error ? error.message : 'Failed to save wish to persistent database.',
      },
    };
  }

  const effectiveSubmissionNumber = Math.max(
    clientSubmissionNumber,
    saveResult.saved ? saveResult.totalStoredCount : clientSubmissionNumber,
  );
  const isPromise = category.toLowerCase().includes('promise');

  // Email delivery runs separately from database storage
  const emailResult = await sendViaWeb3Forms({
    subject: isPromise ? 'Khushi Sent a Promise' : 'Khushi Sent a Birthday Wish',
    fromName: "Khushi's Birthday Website",
    fields: {
      Section: isPromise
        ? 'Chapter 7 — Promises Kept Between Us'
        : 'Chapter 9 — Under the Luminous Moon',
      Question: isPromise
        ? 'Your Promises to Keep, Khushi'
        : 'Send a Wish Into Your Night Sky',
      Message: wishText,
    },
  });

  if (emailResult.delivered && saveResult.saved) {
    saveResult.wish.emailDelivered = true;
    await markWishEmailDelivered(saveResult.wish.id, true).catch(() => undefined);
  }

  const overallSuccess = saveResult.saved || emailResult.delivered;

  return {
    status: overallSuccess ? 200 : 503,
    body: {
      success: overallSuccess,
      wish: saveResult.wish,
      savedToDb: saveResult.saved,
      persistenceMode: saveResult.persistenceMode,
      isPermanentStorage: saveResult.isPermanent,
      dbWarning: saveResult.warning,
      journeyRound,
      submissionNumber: effectiveSubmissionNumber,
      emailDelivered: emailResult.delivered,
      emailStatus: emailResult.status,
      emailMessage: emailResult.message,
    },
  };
}

export async function handleSubmitFeedback(rawBody: unknown): Promise<HandlerResponse> {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const feeling = cleanText(body.feeling, 200);
  const madeSmile = cleanText(body.madeSmile, 80);
  const message = cleanMultilineText(body.message, 1500);
  const journeyRound = parsePositiveInt(body.journeyRound, 1);
  const clientSubmissionNumber = parsePositiveInt(body.submissionNumber, 1);
  const clientTotalSubmissions = parsePositiveInt(body.totalSubmissions, clientSubmissionNumber);

  if (!feeling && !madeSmile && message.length < 2) {
    return {
      status: 400,
      body: {
        success: false,
        emailDelivered: false,
        error: 'Please share a few words or select how you felt before sending.',
      },
    };
  }

  const countRecord = await recordFeedbackSubmission(journeyRound);
  const effectiveFeedbackNumber = Math.max(
    clientSubmissionNumber,
    countRecord.feedbackSubmissionCount,
  );
  const effectiveTotalNumber = Math.max(clientTotalSubmissions, countRecord.totalAcrossTypes);

  const emailResult = await sendViaWeb3Forms({
    subject: 'Khushi Shared Birthday Feedback',
    fromName: "Khushi's Birthday Website",
    fields: {
      Section: 'Chapter 10 — Before the Door Closes',
      'How did you feel while exploring this website?': feeling || 'Not answered',
      'Did this little gift make you happy?': madeSmile || 'Not answered',
      'Is there anything you would like to tell Harsh?': message || 'Not answered',
    },
  });

  return {
    status: emailResult.delivered ? 200 : 502,
    body: {
      success: emailResult.delivered,
      journeyRound,
      submissionNumber: effectiveFeedbackNumber,
      emailDelivered: emailResult.delivered,
      emailStatus: emailResult.status,
      message: emailResult.message,
      error: emailResult.delivered ? undefined : emailResult.message,
    },
  };
}
