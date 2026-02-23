import { GameState, ChapterProgress, InventoryItem } from '@/types/game';

const STORAGE_KEY = 'lyri-pony-kingdom-save';

const defaultChapterProgress: Record<number, ChapterProgress> = {
  1: { questionsCompleted: 0, questionsRequired: 10, bossDefeated: false, bestScore: 0 },
  2: { questionsCompleted: 0, questionsRequired: 12, bossDefeated: false, bestScore: 0 },
  3: { questionsCompleted: 0, questionsRequired: 15, bossDefeated: false, bestScore: 0 },
  4: { questionsCompleted: 0, questionsRequired: 18, bossDefeated: false, bestScore: 0 },
  5: { questionsCompleted: 0, questionsRequired: 20, bossDefeated: false, bestScore: 0 },
};

const defaultInventory: InventoryItem[] = [
  { id: 'outfit-default', type: 'outfit', name: 'Basic Saddle', price: 0, owned: true, equipped: true },
  { id: 'outfit-sparkle', type: 'outfit', name: 'Sparkle Dress', price: 50, owned: false, equipped: false },
  { id: 'outfit-rainbow', type: 'outfit', name: 'Rainbow Cape', price: 100, owned: false, equipped: false },
  { id: 'outfit-princess', type: 'outfit', name: 'Princess Crown', price: 200, owned: false, equipped: false },
  { id: 'decoration-flowers', type: 'decoration', name: 'Flower Garland', price: 30, owned: false, equipped: false },
  { id: 'decoration-stars', type: 'decoration', name: 'Hanging Stars', price: 60, owned: false, equipped: false },
  { id: 'decoration-rainbow', type: 'decoration', name: 'Rainbow Arch', price: 150, owned: false, equipped: false },
];

export const defaultGameState: GameState = {
  playerName: 'Lyri',
  currentChapter: 1,
  unlockedChapters: [1],
  rainbowCoins: 0,
  stars: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalCorrect: 0,
  totalAttempted: 0,
  inventory: defaultInventory,
  ponyOutfit: 'outfit-default',
  stableDecorations: [],
  chapterProgress: defaultChapterProgress,
  settings: {
    soundEnabled: true,
    musicEnabled: true,
    speechEnabled: true,
    speechRate: 0.9,
  },
};

export function loadGameState(): GameState {
  if (typeof window === 'undefined') {
    return defaultGameState;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<GameState>;
      return { ...defaultGameState, ...parsed };
    }
  } catch (error) {
    console.error('Failed to load game state:', error);
  }

  return defaultGameState;
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

export function resetGameState(): GameState {
  if (typeof window === 'undefined') return defaultGameState;

  localStorage.removeItem(STORAGE_KEY);
  return defaultGameState;
}
