'use client';

import Link from 'next/link';
import { useGame } from '@/context/GameContext';
import { CoinDisplay } from './CoinDisplay';
import { Button } from './Button';

interface HeaderProps {
  showBackButton?: boolean;
  title?: string;
}

export function Header({ showBackButton = false, title }: HeaderProps) {
  const { state } = useGame();

  return (
    <header className="relative z-10 flex items-center justify-between p-4 md:p-6">
      <div className="flex items-center gap-4">
        {showBackButton ? (
          <Link href="/">
            <Button variant="secondary" size="sm">
              ← Back to Map
            </Button>
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-4xl">🦄</span>
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
                {title || "Lyri's Magical Pony Kingdom"}
              </h1>
              <p className="text-sm text-gray-600">
                Welcome, <span className="font-semibold text-pink-500">{state.playerName}</span>!
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <CoinDisplay />

        <Link href="/shop">
          <Button variant="warning" size="sm">
            🛒 Shop
          </Button>
        </Link>
      </div>
    </header>
  );
}
