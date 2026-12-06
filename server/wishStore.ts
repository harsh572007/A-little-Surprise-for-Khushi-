import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import crypto from 'node:crypto';

export interface WishRecord {
  id: string;
  wishText: string;
  starX: number;
  starY: number;
  emailDelivered: boolean;
  createdAt: string;
}

export type PersistenceMode = 'postgres' | 'preview-memory' | 'unconfigured';

export interface WishListResult {
  wishes: WishRecord[];
  persistenceMode: PersistenceMode;
  isPermanent: boolean;
  warning?: string;
}

export interface WishSaveResult {
  wish: WishRecord;
  saved: boolean;
  persistenceMode: PersistenceMode;
  isPermanent: boolean;
  totalStoredCount: number;
  warning?: string;
}

export interface FeedbackCountResult {
  feedbackSubmissionCount: number;
  totalAcrossTypes: number;
  persistenceMode: PersistenceMode;
  isPermanent: boolean;
}

// In-memory preview fallback ONLY for local/Cloud Run preview before cloud DB env vars are added.
// Never used as permanent storage on Vercel.
const previewSessionWishes: WishRecord[] = [];
let previewSessionFeedbackCount = 0;

function getPostgresUrl(): string | undefined {
  return process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || undefined;
}

export function detectPersistenceMode(): { mode: PersistenceMode; isPermanent: boolean } {
  if (getPostgresUrl()) {
    return { mode: 'postgres', isPermanent: true };
  }
  if (process.env.VERCEL === '1') {
    return { mode: 'unconfigured', isPermanent: false };
  }
  return { mode: 'preview-memory', isPermanent: false };
}

let pgSchemaInitialized = false;

async function ensurePostgresTable(sql: NeonQueryFunction<false, false>): Promise<void> {
  if (pgSchemaInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS khushi_wishes (
      id TEXT PRIMARY KEY,
      wish_text TEXT NOT NULL,
      star_x DOUBLE PRECISION NOT NULL,
      star_y DOUBLE PRECISION NOT NULL,
      email_delivered BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS khushi_feedback_events (
      id TEXT PRIMARY KEY,
      journey_round INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  pgSchemaInitialized = true;
}

function generateWishCoordinates(indexHint: number): { starX: number; starY: number } {
  // Deterministic-feeling organic constellation spread avoiding the central moon (35%-65%)
  const angle = ((indexHint * 137.508 + Math.random() * 25) % 360) * (Math.PI / 180);
  const radius = 26 + (indexHint % 4) * 5 + Math.random() * 6;
  const rawX = 50 + Math.cos(angle) * radius;
  const rawY = 44 + Math.sin(angle) * (radius * 0.68);
  return {
    starX: Number(Math.min(88, Math.max(12, rawX)).toFixed(2)),
    starY: Number(Math.min(78, Math.max(14, rawY)).toFixed(2)),
  };
}

export async function listWishes(): Promise<WishListResult> {
  const { mode } = detectPersistenceMode();

  if (mode === 'postgres') {
    const sql = neon(getPostgresUrl()!);
    await ensurePostgresTable(sql);
    const rows = (await sql`
      SELECT id, wish_text, star_x, star_y, email_delivered, created_at
      FROM khushi_wishes
      ORDER BY created_at DESC
      LIMIT 60
    `) as Array<{
      id: string;
      wish_text: string;
      star_x: number;
      star_y: number;
      email_delivered: boolean;
      created_at: string | Date;
    }>;

    return {
      wishes: rows.map((row) => ({
        id: row.id,
        wishText: row.wish_text,
        starX: Number(row.star_x),
        starY: Number(row.star_y),
        emailDelivered: Boolean(row.email_delivered),
        createdAt: new Date(row.created_at).toISOString(),
      })),
      persistenceMode: 'postgres',
      isPermanent: true,
    };
  }

  if (mode === 'unconfigured') {
    return {
      wishes: [],
      persistenceMode: 'unconfigured',
      isPermanent: false,
      warning:
        'Neon PostgreSQL is not configured on Vercel. Set DATABASE_URL to persist wishes across visits.',
    };
  }

  return {
    wishes: [...previewSessionWishes],
    persistenceMode: 'preview-memory',
    isPermanent: false,
    warning:
      'Running with temporary session memory for preview. Add DATABASE_URL (Neon PostgreSQL) for permanent cross-visit storage.',
  };
}

export async function createWish(wishText: string): Promise<WishSaveResult> {
  const { mode } = detectPersistenceMode();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (mode === 'postgres') {
    const sql = neon(getPostgresUrl()!);
    await ensurePostgresTable(sql);
    const countRows = (await sql`SELECT COUNT(*)::int AS count FROM khushi_wishes`) as Array<{
      count: number;
    }>;
    const existingCount = countRows[0]?.count ?? 0;
    const coords = generateWishCoordinates(existingCount);
    const wish: WishRecord = {
      id,
      wishText,
      starX: coords.starX,
      starY: coords.starY,
      emailDelivered: false,
      createdAt,
    };

    await sql`
      INSERT INTO khushi_wishes (id, wish_text, star_x, star_y, email_delivered, created_at)
      VALUES (${wish.id}, ${wish.wishText}, ${wish.starX}, ${wish.starY}, FALSE, ${wish.createdAt})
    `;

    return {
      wish,
      saved: true,
      persistenceMode: 'postgres',
      isPermanent: true,
      totalStoredCount: existingCount + 1,
    };
  }

  const coords = generateWishCoordinates(previewSessionWishes.length);
  const wish: WishRecord = {
    id,
    wishText,
    starX: coords.starX,
    starY: coords.starY,
    emailDelivered: false,
    createdAt,
  };

  if (mode === 'unconfigured') {
    return {
      wish,
      saved: false,
      persistenceMode: 'unconfigured',
      isPermanent: false,
      totalStoredCount: 1,
      warning:
        'Neon PostgreSQL is not configured on Vercel (missing DATABASE_URL). Wish was not saved to permanent storage.',
    };
  }

  previewSessionWishes.unshift(wish);
  if (previewSessionWishes.length > 60) previewSessionWishes.pop();

  return {
    wish,
    saved: true,
    persistenceMode: 'preview-memory',
    isPermanent: false,
    totalStoredCount: previewSessionWishes.length,
    warning:
      'Saved in temporary preview session memory only. Add DATABASE_URL (Neon PostgreSQL) for permanent storage.',
  };
}

export async function recordFeedbackSubmission(journeyRound: number): Promise<FeedbackCountResult> {
  const { mode } = detectPersistenceMode();

  if (mode === 'postgres') {
    try {
      const sql = neon(getPostgresUrl()!);
      await ensurePostgresTable(sql);
      const id = crypto.randomUUID();
      await sql`
        INSERT INTO khushi_feedback_events (id, journey_round, created_at)
        VALUES (${id}, ${journeyRound}, ${new Date().toISOString()})
      `;
      const feedbackRows = (await sql`
        SELECT COUNT(*)::int AS count FROM khushi_feedback_events
      `) as Array<{ count: number }>;
      const wishRows = (await sql`
        SELECT COUNT(*)::int AS count FROM khushi_wishes
      `) as Array<{ count: number }>;
      const fbCount = feedbackRows[0]?.count ?? 1;
      const wishCount = wishRows[0]?.count ?? 0;
      return {
        feedbackSubmissionCount: fbCount,
        totalAcrossTypes: fbCount + wishCount,
        persistenceMode: 'postgres',
        isPermanent: true,
      };
    } catch {
      return {
        feedbackSubmissionCount: 1,
        totalAcrossTypes: 1,
        persistenceMode: 'postgres',
        isPermanent: false,
      };
    }
  }

  if (mode === 'unconfigured') {
    return {
      feedbackSubmissionCount: 1,
      totalAcrossTypes: 1,
      persistenceMode: 'unconfigured',
      isPermanent: false,
    };
  }

  previewSessionFeedbackCount += 1;
  return {
    feedbackSubmissionCount: previewSessionFeedbackCount,
    totalAcrossTypes: previewSessionFeedbackCount + previewSessionWishes.length,
    persistenceMode: 'preview-memory',
    isPermanent: false,
  };
}

export async function markWishEmailDelivered(wishId: string, delivered: boolean): Promise<void> {
  if (!delivered) return;
  const { mode } = detectPersistenceMode();

  if (mode === 'postgres') {
    const sql = neon(getPostgresUrl()!);
    await sql`UPDATE khushi_wishes SET email_delivered = TRUE WHERE id = ${wishId}`;
    return;
  }

  if (mode === 'preview-memory') {
    const target = previewSessionWishes.find((item) => item.id === wishId);
    if (target) target.emailDelivered = true;
  }
}
