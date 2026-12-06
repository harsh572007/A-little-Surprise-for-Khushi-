import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';

export interface KhushiPromiseEntry {
  id: string;
  text: string;
  createdAt: string;
  sentToHarsh?: boolean;
}

export interface MilestonesState {
  giftTeaserOpened: boolean;
  ribbonCut: boolean;
  birthdayPhotoScratched: boolean;
  candlesExtinguished: boolean[];
  cakeCut: boolean;
  wishMade: boolean;
  highFiveCount: number;
  appreciatedIds: string[];
  feetTouched: boolean;
  feetTouchedCount: number;
  mainLetterOpened: boolean;
  blessingReceived: boolean;
  starlightCharms: Array<'boxes' | 'jar' | 'memory' | 'riddle' | 'secret'>;
  secretRoomObjects: string[];
  secretRoomFound: boolean;
  teddyKnocks: number;
  teddyBoxOpened: boolean;
  teddyPetCount: number;
  promisesSealedIds: string[];
  khushiPromises: KhushiPromiseEntry[];
  promiseSealConfirmed: boolean;
  openedWhenIds: string[];
  moonSurpriseAccepted: boolean;
  moonRibbonUnwrapped: boolean;
  moonPhotoScratched: boolean;
  constellationStarIds: string[];
  hugCount: number;
  doorClosed: boolean;
}

export interface SubmissionCounts {
  wishes: number;
  promises: number;
  feedback: number;
  total: number;
}

export interface ExperienceProgress {
  currentPage: number;
  highestUnlockedPage: number;
  visitedPages: number[];
  journeyRound: number;
  submissionCounts: SubmissionCounts;
  milestones: MilestonesState;
}

const STORAGE_KEY = 'khushi_birthday_v2';
const LEGACY_STORAGE_KEY = 'khushi_birthday_v1';

export const CHAPTER_META = [
  { page: 1, title: 'Gift & Ribboned Threshold', shortTitle: 'Entrance' },
  { page: 2, title: 'Cake, Wishes & High-Five', shortTitle: 'Celebration' },
  { page: 3, title: 'Appreciation & Respect', shortTitle: 'Appreciation' },
  { page: 4, title: 'Letters & Keepsake Notes', shortTitle: 'Letters' },
  { page: 5, title: 'Starlight Gift Room', shortTitle: 'Gift Room' },
  { page: 6, title: 'Giant Teddy Gift Box', shortTitle: 'Teddy Gift' },
  { page: 7, title: 'Promises & Keep-Promise', shortTitle: 'Promises' },
  { page: 8, title: 'Open When Keepsakes', shortTitle: 'Open When' },
  { page: 9, title: 'Moon Gate & Wish Sky', shortTitle: 'Moon Sky' },
  { page: 10, title: 'Night Finale & Last Hug', shortTitle: 'Finale' },
] as const;

const TOTAL_CHAPTERS = CHAPTER_META.length;

function createInitialMilestones(): MilestonesState {
  return {
    giftTeaserOpened: false,
    ribbonCut: false,
    birthdayPhotoScratched: false,
    candlesExtinguished: BIRTHDAY_CONTENT.celebration.candleLabels.map(() => false),
    cakeCut: false,
    wishMade: false,
    highFiveCount: 0,
    appreciatedIds: [],
    feetTouched: false,
    feetTouchedCount: 0,
    mainLetterOpened: false,
    blessingReceived: false,
    starlightCharms: [],
    secretRoomObjects: [],
    secretRoomFound: false,
    teddyKnocks: 0,
    teddyBoxOpened: false,
    teddyPetCount: 0,
    promisesSealedIds: [],
    khushiPromises: [],
    promiseSealConfirmed: false,
    openedWhenIds: [],
    moonSurpriseAccepted: false,
    moonRibbonUnwrapped: false,
    moonPhotoScratched: false,
    constellationStarIds: [],
    hugCount: 0,
    doorClosed: false,
  };
}

function createInitialSubmissionCounts(): SubmissionCounts {
  return {
    wishes: 0,
    promises: 0,
    feedback: 0,
    total: 0,
  };
}

function createInitialProgress(): ExperienceProgress {
  return {
    currentPage: 1,
    highestUnlockedPage: 1,
    visitedPages: [1],
    journeyRound: 1,
    submissionCounts: createInitialSubmissionCounts(),
    milestones: createInitialMilestones(),
  };
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function loadSavedProgress(): ExperienceProgress {
  if (typeof window === 'undefined') {
    return createInitialProgress();
  }

  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<ExperienceProgress> | null;
    if (!parsed || typeof parsed !== 'object') {
      return createInitialProgress();
    }
    const defaults = createInitialProgress();
    const rawMilestones =
      parsed.milestones && typeof parsed.milestones === 'object' ? parsed.milestones : undefined;
    const candleLen = BIRTHDAY_CONTENT.celebration.candleLabels.length;
    const savedCandles = Array.isArray(rawMilestones?.candlesExtinguished)
      ? rawMilestones.candlesExtinguished.slice(0, candleLen).map(Boolean)
      : defaults.milestones.candlesExtinguished;
    while (savedCandles.length < candleLen) savedCandles.push(false);

    const validCharms = new Set(['boxes', 'jar', 'memory', 'riddle', 'secret']);
    const savedCharms = Array.isArray(rawMilestones?.starlightCharms)
      ? rawMilestones.starlightCharms.filter((c): c is MilestonesState['starlightCharms'][number] =>
          validCharms.has(c as string),
        )
      : [];

    const savedKhushiPromises = Array.isArray(rawMilestones?.khushiPromises)
      ? rawMilestones.khushiPromises.filter(
          (p): p is KhushiPromiseEntry =>
            Boolean(p) && typeof p.id === 'string' && typeof p.text === 'string',
        )
      : [];

    return {
      currentPage:
        typeof parsed.currentPage === 'number' &&
        parsed.currentPage >= 1 &&
        parsed.currentPage <= TOTAL_CHAPTERS
          ? parsed.currentPage
          : 1,
      highestUnlockedPage:
        typeof parsed.highestUnlockedPage === 'number' &&
        parsed.highestUnlockedPage >= 1 &&
        parsed.highestUnlockedPage <= TOTAL_CHAPTERS
          ? parsed.highestUnlockedPage
          : 1,
      visitedPages: Array.isArray(parsed.visitedPages)
        ? Array.from(
            new Set([
              1,
              ...parsed.visitedPages.filter(
                (n): n is number => typeof n === 'number' && n >= 1 && n <= TOTAL_CHAPTERS,
              ),
            ]),
          )
        : [1],
      journeyRound:
        typeof parsed.journeyRound === 'number' && parsed.journeyRound >= 1
          ? Math.floor(parsed.journeyRound)
          : 1,
      submissionCounts: {
        wishes: Math.max(0, Number(parsed.submissionCounts?.wishes) || 0),
        promises: Math.max(0, Number(parsed.submissionCounts?.promises) || 0),
        feedback: Math.max(0, Number(parsed.submissionCounts?.feedback) || 0),
        total: Math.max(0, Number(parsed.submissionCounts?.total) || 0),
      },
      milestones: {
        ...defaults.milestones,
        ...(rawMilestones || {}),
        candlesExtinguished: savedCandles,
        appreciatedIds: asStringArray(rawMilestones?.appreciatedIds),
        starlightCharms: savedCharms,
        secretRoomObjects: asStringArray(rawMilestones?.secretRoomObjects),
        promisesSealedIds: asStringArray(rawMilestones?.promisesSealedIds),
        khushiPromises: savedKhushiPromises,
        openedWhenIds: asStringArray(rawMilestones?.openedWhenIds),
        constellationStarIds: asStringArray(rawMilestones?.constellationStarIds),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

interface ExperienceContextValue {
  progress: ExperienceProgress;
  canAccessPage: (page: number) => boolean;
  isPageReadyToAdvance: (page: number) => boolean;
  goToPage: (page: number) => void;
  advanceFromPage: (fromPage: number) => void;
  updateMilestones: (updater: (prev: MilestonesState) => MilestonesState) => void;
  replayFromBeginning: (mode: 'fresh' | 'keep-unlocked') => void;
  recordSubmissionCount: (kind: 'wishes' | 'promises' | 'feedback') => {
    journeyRound: number;
    submissionNumber: number;
    totalSubmissions: number;
  };
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ExperienceProgress>(() => loadSavedProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [progress]);

  const canAccessPage = useCallback(
    (page: number) => {
      return page <= progress.highestUnlockedPage || progress.visitedPages.includes(page);
    },
    [progress.highestUnlockedPage, progress.visitedPages],
  );

  const isPageReadyToAdvance = useCallback(
    (page: number) => {
      const m = progress.milestones;
      switch (page) {
        case 1:
          return m.ribbonCut;
        case 2:
          return (
            m.birthdayPhotoScratched &&
            m.candlesExtinguished.every(Boolean) &&
            m.cakeCut &&
            m.wishMade
          );
        case 3:
          return m.appreciatedIds.length >= 3;
        case 4:
          return m.mainLetterOpened;
        case 5:
          return m.starlightCharms.length >= 5;
        case 6:
          return m.teddyBoxOpened;
        case 7:
          return m.promisesSealedIds.length >= 2 && m.promiseSealConfirmed;
        case 8:
          return m.openedWhenIds.length >= 1;
        case 9:
          return m.moonSurpriseAccepted && m.moonRibbonUnwrapped && m.moonPhotoScratched;
        case 10:
          return true;
        default:
          return false;
      }
    },
    [progress.milestones],
  );

  const goToPage = useCallback((page: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, page));
    setProgress((prev) => {
      const allowed = clamped <= prev.highestUnlockedPage || prev.visitedPages.includes(clamped);
      if (!allowed) return prev;
      return {
        ...prev,
        currentPage: clamped,
        visitedPages: Array.from(new Set([...prev.visitedPages, clamped])).sort((a, b) => a - b),
      };
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const advanceFromPage = useCallback((fromPage: number) => {
    const nextPage = Math.min(TOTAL_CHAPTERS, fromPage + 1);
    setProgress((prev) => ({
      ...prev,
      currentPage: nextPage,
      highestUnlockedPage: Math.max(prev.highestUnlockedPage, nextPage),
      visitedPages: Array.from(new Set([...prev.visitedPages, fromPage, nextPage])).sort(
        (a, b) => a - b,
      ),
    }));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const updateMilestones = useCallback((updater: (prev: MilestonesState) => MilestonesState) => {
    setProgress((prev) => ({
      ...prev,
      milestones: updater(prev.milestones),
    }));
  }, []);

  const replayFromBeginning = useCallback((mode: 'fresh' | 'keep-unlocked') => {
    setProgress((prev) => {
      const freshMilestones = createInitialMilestones();
      return {
        ...prev,
        currentPage: 1,
        highestUnlockedPage: mode === 'fresh' ? 1 : prev.highestUnlockedPage,
        visitedPages: mode === 'fresh' ? [1] : Array.from(new Set([1, ...prev.visitedPages])),
        journeyRound: prev.journeyRound + 1,
        milestones: {
          ...freshMilestones,
          // Preserve promises Khushi already sealed & sent to Harsh
          khushiPromises: prev.milestones.khushiPromises,
        },
      };
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const submissionRef = React.useRef({
    journeyRound: progress.journeyRound,
    submissionCounts: progress.submissionCounts,
  });
  submissionRef.current = {
    journeyRound: progress.journeyRound,
    submissionCounts: progress.submissionCounts,
  };

  const recordSubmissionCount = useCallback((kind: 'wishes' | 'promises' | 'feedback') => {
    const cur = submissionRef.current;
    const nextKindCount = (cur.submissionCounts[kind] || 0) + 1;
    const nextTotal = (cur.submissionCounts.total || 0) + 1;
    const updatedCounts: SubmissionCounts = {
      ...cur.submissionCounts,
      [kind]: nextKindCount,
      total: nextTotal,
    };
    submissionRef.current = {
      journeyRound: cur.journeyRound,
      submissionCounts: updatedCounts,
    };
    setProgress((prev) => ({
      ...prev,
      submissionCounts: {
        ...prev.submissionCounts,
        [kind]: (prev.submissionCounts[kind] || 0) + 1,
        total: (prev.submissionCounts.total || 0) + 1,
      },
    }));
    return {
      journeyRound: cur.journeyRound,
      submissionNumber: nextKindCount,
      totalSubmissions: nextTotal,
    };
  }, []);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      progress,
      canAccessPage,
      isPageReadyToAdvance,
      goToPage,
      advanceFromPage,
      updateMilestones,
      replayFromBeginning,
      recordSubmissionCount,
    }),
    [
      advanceFromPage,
      canAccessPage,
      goToPage,
      isPageReadyToAdvance,
      progress,
      recordSubmissionCount,
      replayFromBeginning,
      updateMilestones,
    ],
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used within ExperienceProvider');
  }
  return ctx;
}
