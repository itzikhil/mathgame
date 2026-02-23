'use client';

import { useEffect } from 'react';
import { MathProblem } from '@/types/game';
import { formatProblem, formatProblemForSpeech } from '@/lib/math';
import { speechManager } from '@/lib/speech';
import { Button } from '@/components/ui/Button';

interface ProblemCardProps {
  problem: MathProblem;
  chapterIcon: string;
}

export function ProblemCard({ problem, chapterIcon }: ProblemCardProps) {
  const problemText = formatProblem(problem);

  const handleReadAloud = () => {
    speechManager?.readProblem(formatProblemForSpeech(problem));
  };

  // Auto-read problem on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      handleReadAloud();
    }, 300);
    return () => clearTimeout(timer);
  }, [problem.id]);

  return (
    <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border-4 border-white/50">
      {/* Decorative corner icons */}
      <div className="absolute -top-4 -left-4 text-4xl animate-bounce-slow">{chapterIcon}</div>
      <div className="absolute -top-4 -right-4 text-4xl animate-bounce-slow" style={{ animationDelay: '0.5s' }}>{chapterIcon}</div>

      {/* Problem display */}
      <div className="text-center">
        <p className="text-lg text-gray-500 mb-2">Solve this problem:</p>

        <div className="relative inline-block">
          <p
            className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 py-4"
            style={{ fontFamily: 'var(--font-nunito), system-ui' }}
          >
            {problemText}
          </p>

          {/* Sparkle decorations */}
          <span className="absolute -top-2 -left-4 text-2xl animate-pulse">✨</span>
          <span className="absolute -bottom-2 -right-4 text-2xl animate-pulse" style={{ animationDelay: '0.3s' }}>✨</span>
        </div>
      </div>

      {/* Read aloud button */}
      <div className="flex justify-center mt-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleReadAloud}
          className="gap-2"
        >
          🔊 Read Aloud
        </Button>
      </div>
    </div>
  );
}
