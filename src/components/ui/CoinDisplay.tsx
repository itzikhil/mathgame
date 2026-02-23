'use client';

import { useGame } from '@/context/GameContext';

export function CoinDisplay() {
  const { state } = useGame();

  return (
    <div className="flex items-center gap-4">
      {/* Rainbow Coins */}
      <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
        <span className="text-2xl animate-bounce" style={{ animationDuration: '2s' }}>
          🪙
        </span>
        <span className="font-bold text-lg bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
          {state.rainbowCoins}
        </span>
      </div>

      {/* Stars */}
      <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
        <span className="text-2xl animate-pulse">⭐</span>
        <span className="font-bold text-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {state.stars}
        </span>
      </div>

      {/* Streak */}
      {state.currentStreak > 0 && (
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
          <span className="text-2xl">🔥</span>
          <span className="font-bold text-lg text-orange-500">
            {state.currentStreak}
          </span>
        </div>
      )}
    </div>
  );
}
