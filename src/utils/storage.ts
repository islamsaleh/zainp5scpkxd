export interface GameState {
  coins: number;
  gems: number;
  xp: number;
  level: number;
  chStars: Record<number, number>;
  factsGot: Record<string, boolean>;
  answeredOk: Record<string, boolean>;
  matchDone: Record<number, boolean>;
  blitzBest: number;
  examBest: number;
  collectedOrbs: number;
  shopVisits: number;
  answeredCount: number;
  blitzRuns: number;
  owned: {
    outfit: string[];
    hat: string[];
    trail: string[];
    robo: string[];
  };
  equipped: {
    outfit: string;
    hat: string;
    trail: string;
    robo: string;
  };
  questsDone: Record<string, boolean>;
  armBent: boolean;
  germination: {
    water: boolean;
    air: boolean;
    warmth: boolean;
  };
  micEye: number;
  micObj: number;
  cloudCover: number;
}

const STORE_KEY = 'zain_science_pkxd_v1';

export const DEFAULT_STATE: GameState = {
  coins: 120,
  gems: 15,
  xp: 0,
  level: 1,
  chStars: {},
  factsGot: {},
  answeredOk: {},
  matchDone: {},
  blitzBest: 0,
  examBest: 0,
  collectedOrbs: 0,
  shopVisits: 0,
  answeredCount: 0,
  blitzRuns: 0,
  owned: {
    outfit: ['explorer'],
    hat: ['cap'],
    trail: ['sparkle'],
    robo: ['sky'],
  },
  equipped: {
    outfit: 'explorer',
    hat: 'cap',
    trail: 'sparkle',
    robo: 'sky',
  },
  questsDone: {},
  armBent: true,
  germination: { water: true, air: true, warmth: true },
  micEye: 10,
  micObj: 40,
  cloudCover: 4,
};

export function loadGameState(): GameState {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (!saved) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      owned: {
        ...DEFAULT_STATE.owned,
        ...(parsed.owned || {}),
      },
      equipped: {
        ...DEFAULT_STATE.equipped,
        ...(parsed.equipped || {}),
      },
      germination: {
        ...DEFAULT_STATE.germination,
        ...(parsed.germination || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota issues
  }
}
