export type StudyPhase = "aula" | "listen" | "dialogue" | "match" | "review" | "done";

export type AudioSpeed = 0.8 | 1.0;

export interface PackProgress {
  aulaIndex: number;
  listenIndex: number;
  listenCorrectIds: string[];
  completedPhases: Array<"aula" | "listen" | "dialogue" | "match">;
  updatedAt: number;
}

export interface Sm2Item {
  phraseId: string;
  packId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number;
  lapses: number;
  lastErrorAt: number;
}

export interface StudyStore {
  version: 3;
  activePackId: string;
  audioSpeed: AudioSpeed;
  packProgress: Record<string, PackProgress>;
  sm2: Record<string, Sm2Item>;
}

const STORAGE_KEY = "alemao-no-trabalho:v3";
const DAY_MS = 86_400_000;

export function createDefaultProgress(): PackProgress {
  return {
    aulaIndex: 0,
    listenIndex: 0,
    listenCorrectIds: [],
    completedPhases: [],
    updatedAt: Date.now(),
  };
}

export function createDefaultStore(defaultPackId: string): StudyStore {
  return {
    version: 3,
    activePackId: defaultPackId,
    audioSpeed: 1.0,
    packProgress: {},
    sm2: {},
  };
}

export function loadStudyStore(defaultPackId: string): StudyStore {
  if (typeof window === "undefined") {
    return createDefaultStore(defaultPackId);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore(defaultPackId);
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    if (parsed.version !== 3) return createDefaultStore(defaultPackId);
    return {
      version: 3,
      activePackId: typeof parsed.activePackId === "string" ? parsed.activePackId : defaultPackId,
      audioSpeed: parsed.audioSpeed === 0.8 ? 0.8 : 1.0,
      packProgress: parsed.packProgress && typeof parsed.packProgress === "object" ? parsed.packProgress : {},
      sm2: parsed.sm2 && typeof parsed.sm2 === "object" ? parsed.sm2 : {},
    };
  } catch {
    return createDefaultStore(defaultPackId);
  }
}

export function saveStudyStore(store: StudyStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Registra um erro no modo Ouvir ou Pares na fila SM-2 usando o ID imutável da frase.
 * O item fica imediatamente pendente para revisão.
 */
export function recordSm2Error(
  sm2: Record<string, Sm2Item>,
  phraseId: string,
  packId: string,
  now = Date.now(),
): Record<string, Sm2Item> {
  const existing = sm2[phraseId];
  const nextEase = existing ? Math.max(1.3, Number((existing.easeFactor - 0.2).toFixed(2))) : 2.5;
  return {
    ...sm2,
    [phraseId]: {
      phraseId,
      packId,
      repetitions: 0,
      intervalDays: 0,
      easeFactor: nextEase,
      nextReviewAt: now,
      lapses: (existing?.lapses ?? 0) + 1,
      lastErrorAt: now,
    },
  };
}

/**
 * Atualiza um item da fila SM-2 após uma tentativa de revisão.
 * - correct=true: aplica progressão de intervalo SM-2 (1d -> 6d -> interval * EF)
 * - correct=false: reseta repetições e mantém pendente para revisar novamente
 */
export function reviewSm2Item(
  sm2: Record<string, Sm2Item>,
  phraseId: string,
  packId: string,
  correct: boolean,
  now = Date.now(),
): Record<string, Sm2Item> {
  const existing = sm2[phraseId] ?? {
    phraseId,
    packId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: now,
    lapses: 0,
    lastErrorAt: now,
  };

  if (!correct) {
    return {
      ...sm2,
      [phraseId]: {
        ...existing,
        repetitions: 0,
        intervalDays: 0,
        easeFactor: Math.max(1.3, Number((existing.easeFactor - 0.2).toFixed(2))),
        nextReviewAt: now,
        lapses: existing.lapses + 1,
        lastErrorAt: now,
      },
    };
  }

  let nextInterval = 1;
  if (existing.repetitions === 0) {
    nextInterval = 1;
  } else if (existing.repetitions === 1) {
    nextInterval = 6;
  } else {
    nextInterval = Math.max(1, Math.round(existing.intervalDays * existing.easeFactor));
  }

  const nextEase = Math.min(2.8, Number((existing.easeFactor + 0.1).toFixed(2)));

  return {
    ...sm2,
    [phraseId]: {
      ...existing,
      repetitions: existing.repetitions + 1,
      intervalDays: nextInterval,
      easeFactor: nextEase,
      nextReviewAt: now + nextInterval * DAY_MS,
    },
  };
}

export function getDueSm2Items(sm2: Record<string, Sm2Item>, now = Date.now()): Sm2Item[] {
  return Object.values(sm2)
    .filter((item) => item.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt || b.lapses - a.lapses);
}
