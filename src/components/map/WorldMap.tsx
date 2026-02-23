'use client';

import { useGame } from '@/context/GameContext';
import { chapters } from '@/lib/chapters';
import { ChapterNode } from './ChapterNode';

// Position chapters in a winding path
const chapterPositions = [
  { x: 20, y: 75 },  // Chapter 1: Sparkle Forest (bottom left)
  { x: 45, y: 55 },  // Chapter 2: Crystal Caves (middle)
  { x: 75, y: 65 },  // Chapter 3: Rainbow Falls (right)
  { x: 60, y: 35 },  // Chapter 4: Unicorn Meadow (upper middle)
  { x: 30, y: 20 },  // Chapter 5: Starlight Palace (top left)
];

export function WorldMap() {
  const { state, isChapterUnlocked } = useGame();

  return (
    <div className="relative w-full h-full min-h-[600px]">
      {/* Decorative clouds */}
      <div className="absolute top-5 left-10 text-6xl opacity-30 animate-float">☁️</div>
      <div className="absolute top-20 right-20 text-5xl opacity-25 animate-float" style={{ animationDelay: '1s' }}>☁️</div>
      <div className="absolute top-10 left-1/2 text-4xl opacity-20 animate-float" style={{ animationDelay: '2s' }}>☁️</div>

      {/* Path connecting chapters */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFB6C1" />
            <stop offset="50%" stopColor="#DDA0DD" />
            <stop offset="100%" stopColor="#87CEEB" />
          </linearGradient>
        </defs>

        {/* Main path */}
        <path
          d={`
            M ${chapterPositions[0].x} ${chapterPositions[0].y}
            Q ${(chapterPositions[0].x + chapterPositions[1].x) / 2} ${chapterPositions[0].y - 10}
              ${chapterPositions[1].x} ${chapterPositions[1].y}
            Q ${(chapterPositions[1].x + chapterPositions[2].x) / 2} ${chapterPositions[1].y + 15}
              ${chapterPositions[2].x} ${chapterPositions[2].y}
            Q ${chapterPositions[2].x - 5} ${(chapterPositions[2].y + chapterPositions[3].y) / 2}
              ${chapterPositions[3].x} ${chapterPositions[3].y}
            Q ${(chapterPositions[3].x + chapterPositions[4].x) / 2} ${chapterPositions[3].y - 5}
              ${chapterPositions[4].x} ${chapterPositions[4].y}
          `}
          fill="none"
          stroke="url(#pathGradient)"
          strokeWidth="2"
          strokeDasharray="4 2"
          className="opacity-60"
        />
      </svg>

      {/* Decorative elements */}
      <div className="absolute bottom-10 left-5 text-4xl">🌸</div>
      <div className="absolute bottom-20 right-10 text-3xl">🌺</div>
      <div className="absolute top-1/3 left-5 text-3xl">🦋</div>
      <div className="absolute bottom-1/3 right-5 text-3xl animate-bounce" style={{ animationDuration: '3s' }}>🐰</div>

      {/* Chapter nodes */}
      {chapters.map((chapter, index) => (
        <ChapterNode
          key={chapter.id}
          chapter={chapter}
          progress={state.chapterProgress[chapter.id]}
          isUnlocked={isChapterUnlocked(chapter.id)}
          position={chapterPositions[index]}
        />
      ))}

      {/* Pony character at current position */}
      <div
        className="absolute transform -translate-x-1/2 -translate-y-full transition-all duration-700 pointer-events-none"
        style={{
          left: `${chapterPositions[state.currentChapter - 1]?.x || 20}%`,
          top: `${(chapterPositions[state.currentChapter - 1]?.y || 75) - 8}%`,
        }}
      >
        <div className="text-5xl animate-bounce" style={{ animationDuration: '2s' }}>
          🦄
        </div>
      </div>
    </div>
  );
}
