'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { GameState, ChapterProgress } from '@/types/game';
import { loadGameState, saveGameState, defaultGameState } from '@/lib/storage';
import { audioManager } from '@/lib/audio';
import { speechManager } from '@/lib/speech';

type GameAction =
  | { type: 'LOAD_STATE'; payload: GameState }
  | { type: 'ADD_COINS'; payload: number }
  | { type: 'ADD_STARS'; payload: number }
  | { type: 'SET_STREAK'; payload: number }
  | { type: 'RESET_STREAK' }
  | { type: 'INCREMENT_CORRECT' }
  | { type: 'INCREMENT_ATTEMPTED' }
  | { type: 'UNLOCK_CHAPTER'; payload: number }
  | { type: 'SET_CURRENT_CHAPTER'; payload: number }
  | { type: 'UPDATE_CHAPTER_PROGRESS'; payload: { chapter: number; progress: Partial<ChapterProgress> } }
  | { type: 'PURCHASE_ITEM'; payload: string }
  | { type: 'EQUIP_OUTFIT'; payload: string }
  | { type: 'TOGGLE_DECORATION'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<GameState['settings']> }
  | { type: 'RESET_GAME' };

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'ADD_COINS':
      return { ...state, rainbowCoins: state.rainbowCoins + action.payload };

    case 'ADD_STARS':
      return { ...state, stars: state.stars + action.payload };

    case 'SET_STREAK':
      return {
        ...state,
        currentStreak: action.payload,
        bestStreak: Math.max(state.bestStreak, action.payload),
      };

    case 'RESET_STREAK':
      return { ...state, currentStreak: 0 };

    case 'INCREMENT_CORRECT':
      return { ...state, totalCorrect: state.totalCorrect + 1 };

    case 'INCREMENT_ATTEMPTED':
      return { ...state, totalAttempted: state.totalAttempted + 1 };

    case 'UNLOCK_CHAPTER':
      if (state.unlockedChapters.includes(action.payload)) return state;
      return {
        ...state,
        unlockedChapters: [...state.unlockedChapters, action.payload].sort((a, b) => a - b),
      };

    case 'SET_CURRENT_CHAPTER':
      return { ...state, currentChapter: action.payload };

    case 'UPDATE_CHAPTER_PROGRESS':
      return {
        ...state,
        chapterProgress: {
          ...state.chapterProgress,
          [action.payload.chapter]: {
            ...state.chapterProgress[action.payload.chapter],
            ...action.payload.progress,
          },
        },
      };

    case 'PURCHASE_ITEM':
      return {
        ...state,
        inventory: state.inventory.map(item =>
          item.id === action.payload ? { ...item, owned: true } : item
        ),
      };

    case 'EQUIP_OUTFIT':
      return {
        ...state,
        ponyOutfit: action.payload,
        inventory: state.inventory.map(item =>
          item.type === 'outfit'
            ? { ...item, equipped: item.id === action.payload }
            : item
        ),
      };

    case 'TOGGLE_DECORATION':
      const isEquipped = state.stableDecorations.includes(action.payload);
      return {
        ...state,
        stableDecorations: isEquipped
          ? state.stableDecorations.filter(id => id !== action.payload)
          : [...state.stableDecorations, action.payload],
      };

    case 'UPDATE_SETTINGS':
      const newSettings = { ...state.settings, ...action.payload };
      // Update audio/speech managers
      if (action.payload.soundEnabled !== undefined) {
        audioManager?.setEffectsEnabled(action.payload.soundEnabled);
      }
      if (action.payload.musicEnabled !== undefined) {
        audioManager?.setMusicEnabled(action.payload.musicEnabled);
      }
      if (action.payload.speechEnabled !== undefined) {
        speechManager?.setEnabled(action.payload.speechEnabled);
      }
      if (action.payload.speechRate !== undefined) {
        speechManager?.setRate(action.payload.speechRate);
      }
      return { ...state, settings: newSettings };

    case 'RESET_GAME':
      return defaultGameState;

    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  // Helper methods
  addCoins: (amount: number) => void;
  handleCorrectAnswer: (baseCoins?: number) => void;
  handleWrongAnswer: () => void;
  isChapterUnlocked: (chapter: number) => boolean;
  canAfford: (price: number) => boolean;
  purchaseItem: (itemId: string, price: number) => boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, defaultGameState);

  // Load saved state on mount
  useEffect(() => {
    const savedState = loadGameState();
    dispatch({ type: 'LOAD_STATE', payload: savedState });

    // Apply settings to managers
    audioManager?.setEffectsEnabled(savedState.settings.soundEnabled);
    audioManager?.setMusicEnabled(savedState.settings.musicEnabled);
    speechManager?.setEnabled(savedState.settings.speechEnabled);
    speechManager?.setRate(savedState.settings.speechRate);
  }, []);

  // Save state on every change
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  const addCoins = (amount: number) => {
    dispatch({ type: 'ADD_COINS', payload: amount });
  };

  const handleCorrectAnswer = (baseCoins = 5) => {
    dispatch({ type: 'INCREMENT_CORRECT' });
    dispatch({ type: 'INCREMENT_ATTEMPTED' });

    const newStreak = state.currentStreak + 1;
    dispatch({ type: 'SET_STREAK', payload: newStreak });

    // Double coins on streak of 3+
    const multiplier = newStreak >= 3 ? 2 : 1;
    dispatch({ type: 'ADD_COINS', payload: baseCoins * multiplier });

    // Star for every 5 correct
    if ((state.totalCorrect + 1) % 5 === 0) {
      dispatch({ type: 'ADD_STARS', payload: 1 });
    }
  };

  const handleWrongAnswer = () => {
    dispatch({ type: 'INCREMENT_ATTEMPTED' });
    dispatch({ type: 'RESET_STREAK' });
  };

  const isChapterUnlocked = (chapter: number) => {
    return state.unlockedChapters.includes(chapter);
  };

  const canAfford = (price: number) => {
    return state.rainbowCoins >= price;
  };

  const purchaseItem = (itemId: string, price: number) => {
    if (!canAfford(price)) return false;
    dispatch({ type: 'ADD_COINS', payload: -price });
    dispatch({ type: 'PURCHASE_ITEM', payload: itemId });
    return true;
  };

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        addCoins,
        handleCorrectAnswer,
        handleWrongAnswer,
        isChapterUnlocked,
        canAfford,
        purchaseItem,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
