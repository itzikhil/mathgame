export interface ChapterProgress {
  questionsCompleted: number;
  questionsRequired: number;
  bossDefeated: boolean;
  bestScore: number;
}

export interface InventoryItem {
  id: string;
  type: 'outfit' | 'decoration';
  name: string;
  price: number;
  owned: boolean;
  equipped: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  speechEnabled: boolean;
  speechRate: number;
}

export interface GameState {
  playerName: string;
  currentChapter: number;
  unlockedChapters: number[];
  rainbowCoins: number;
  stars: number;
  currentStreak: number;
  bestStreak: number;
  totalCorrect: number;
  totalAttempted: number;
  inventory: InventoryItem[];
  ponyOutfit: string;
  stableDecorations: string[];
  chapterProgress: Record<number, ChapterProgress>;
  settings: GameSettings;
}

export interface Chapter {
  id: number;
  name: string;
  description: string;
  icon: string;
  backgroundColor: string;
  questionsRequired: number;
  bossName: string;
  bossDescription: string;
  ambientSound: string;
}

export interface MathProblem {
  id: string;
  operand1: number;
  operand2: number;
  operation: '+' | '-';
  answer: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export type GameScreen = 'map' | 'practice' | 'boss' | 'shop' | 'settings';
