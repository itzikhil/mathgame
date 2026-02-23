'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Chapter } from '@/types/game';
import { playUnlockSound } from '@/lib/audio';
import { speechManager } from '@/lib/speech';
import Link from 'next/link';

interface BossUnlockedModalProps {
  show: boolean;
  chapter: Chapter;
  onClose: () => void;
}

export function BossUnlockedModal({ show, chapter, onClose }: BossUnlockedModalProps) {
  useEffect(() => {
    if (show) {
      playUnlockSound();
      speechManager?.speak(
        `Amazing work! You've completed enough practice to challenge ${chapter.bossName}! Are you ready for the boss battle?`,
        true
      );
    }
  }, [show, chapter.bossName]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-gradient-to-b from-yellow-100 to-amber-100 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-yellow-300 animate-bounce-slow">
        {/* Decorative elements */}
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-7xl animate-bounce">
          🏆
        </div>
        <div className="absolute -top-2 -left-2 text-4xl animate-wiggle">✨</div>
        <div className="absolute -top-2 -right-2 text-4xl animate-wiggle" style={{ animationDelay: '0.2s' }}>✨</div>

        {/* Content */}
        <div className="text-center mt-8">
          <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-amber-600 mb-4">
            Boss Unlocked!
          </h2>

          <div className="text-6xl mb-4">{chapter.icon}</div>

          <p className="text-lg text-gray-700 mb-2">
            You&apos;ve mastered the practice questions!
          </p>

          <p className="text-xl font-bold text-purple-600 mb-6">
            {chapter.bossDescription}
          </p>

          {/* Boss preview */}
          <div className="bg-white/60 rounded-2xl p-4 mb-6">
            <p className="text-sm text-gray-500 mb-2">Your Challenge:</p>
            <p className="text-2xl font-bold text-gray-800">
              🦄 {chapter.bossName}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <Link href={`/boss/${chapter.id}`}>
              <Button variant="success" size="lg" className="w-full">
                ⚔️ Start Boss Battle!
              </Button>
            </Link>

            <Button variant="secondary" size="md" onClick={onClose}>
              Keep Practicing
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
