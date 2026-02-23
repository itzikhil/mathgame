'use client';

import { useState } from 'react';
import { playClickSound } from '@/lib/audio';

interface AnswerButtonProps {
  value: number;
  onClick: (value: number) => void;
  disabled?: boolean;
  isCorrect?: boolean | null;
  colorIndex: number;
}

const colors = [
  'from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600',
  'from-purple-400 to-purple-500 hover:from-purple-500 hover:to-purple-600',
  'from-sky-400 to-sky-500 hover:from-sky-500 hover:to-sky-600',
  'from-green-400 to-green-500 hover:from-green-500 hover:to-green-600',
];

export function AnswerButton({ value, onClick, disabled, isCorrect, colorIndex }: AnswerButtonProps) {
  const [isShaking, setIsShaking] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    playClickSound();
    onClick(value);

    if (isCorrect === false) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        relative w-full py-6 px-8 rounded-2xl
        text-4xl md:text-5xl font-bold text-white
        bg-gradient-to-b ${colors[colorIndex % colors.length]}
        shadow-lg transform transition-all duration-150
        hover:scale-105 active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
        ${isShaking ? 'animate-shake' : ''}
        ${isCorrect === true ? 'ring-4 ring-yellow-400 animate-pulse' : ''}
        ${isCorrect === false ? 'opacity-60' : ''}
      `}
      style={{
        textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
      }}
    >
      {value}

      {/* Sparkle decoration */}
      <span className="absolute -top-1 -right-1 text-2xl animate-bounce">✨</span>
    </button>
  );
}
