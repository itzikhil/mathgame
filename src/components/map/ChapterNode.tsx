'use client';

import { Chapter, ChapterProgress } from '@/types/game';
import { useGame } from '@/context/GameContext';
import Link from 'next/link';

interface ChapterNodeProps {
  chapter: Chapter;
  progress: ChapterProgress;
  isUnlocked: boolean;
  position: { x: number; y: number };
}

export function ChapterNode({ chapter, progress, isUnlocked, position }: ChapterNodeProps) {
  const { state } = useGame();
  const isCurrentChapter = state.currentChapter === chapter.id;
  const progressPercent = (progress.questionsCompleted / progress.questionsRequired) * 100;

  return (
    <div
      className="absolute transform -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
    >
      {isUnlocked ? (
        <Link href={`/practice/${chapter.id}`}>
          <div
            className={`
              group relative cursor-pointer
              transition-all duration-300
              ${isCurrentChapter ? 'scale-110' : 'hover:scale-105'}
            `}
          >
            {/* Glow effect for current chapter */}
            {isCurrentChapter && (
              <div className="absolute inset-0 rounded-full bg-yellow-300 blur-xl opacity-50 animate-pulse" />
            )}

            {/* Main node */}
            <div
              className={`
                relative w-24 h-24 md:w-28 md:h-28 rounded-full
                bg-gradient-to-br ${chapter.backgroundColor}
                flex items-center justify-center
                shadow-xl border-4 border-white
                transition-all duration-300
                ${isCurrentChapter ? 'ring-4 ring-yellow-400 ring-opacity-75' : ''}
              `}
            >
              <span className="text-4xl md:text-5xl">{chapter.icon}</span>

              {/* Progress ring */}
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="4"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${progressPercent * 2.89} 289`}
                  className="transition-all duration-500"
                />
              </svg>

              {/* Boss defeated badge */}
              {progress.bossDefeated && (
                <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-1 shadow-lg">
                  <span className="text-xl">👑</span>
                </div>
              )}
            </div>

            {/* Chapter name tooltip */}
            <div
              className={`
                absolute top-full left-1/2 transform -translate-x-1/2 mt-2
                bg-white/95 backdrop-blur-sm rounded-xl px-4 py-2
                shadow-lg text-center min-w-max
                transition-all duration-300
                ${isCurrentChapter ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
              `}
            >
              <p className="font-bold text-gray-800">{chapter.name}</p>
              <p className="text-xs text-gray-500">
                {progress.questionsCompleted}/{progress.questionsRequired} questions
              </p>
            </div>
          </div>
        </Link>
      ) : (
        <div className="relative">
          {/* Locked node */}
          <div
            className={`
              w-24 h-24 md:w-28 md:h-28 rounded-full
              bg-gradient-to-br from-gray-300 to-gray-400
              flex items-center justify-center
              shadow-xl border-4 border-gray-200
              opacity-60
            `}
          >
            <span className="text-4xl md:text-5xl">🔒</span>
          </div>

          {/* Locked tooltip */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 opacity-0 hover:opacity-100 transition-opacity">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg text-center min-w-max">
              <p className="font-bold text-gray-500">{chapter.name}</p>
              <p className="text-xs text-gray-400">Complete previous chapter to unlock</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
