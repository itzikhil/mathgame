'use client';

import { useEffect, useState, useCallback } from 'react';

interface QuestionTimerProps {
  duration: number; // seconds
  isRunning: boolean;
  onTimeUp: () => void;
  onReset?: number; // increment this to reset timer
}

export function QuestionTimer({ duration, isRunning, onTimeUp, onReset }: QuestionTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [hasTriggered, setHasTriggered] = useState(false);

  // Reset timer when onReset changes or duration changes
  useEffect(() => {
    setTimeLeft(duration);
    setHasTriggered(false);
  }, [onReset, duration]);

  // Countdown logic
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 0.1;
        if (newTime <= 0 && !hasTriggered) {
          setHasTriggered(true);
          setTimeout(() => onTimeUp(), 0);
          return 0;
        }
        return Math.max(0, newTime);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, onTimeUp, hasTriggered]);

  const percentage = (timeLeft / duration) * 100;

  // Color based on time remaining
  const getColor = () => {
    if (percentage > 50) return 'from-green-400 to-green-500';
    if (percentage > 25) return 'from-yellow-400 to-orange-500';
    return 'from-red-400 to-red-500';
  };

  const getTextColor = () => {
    if (percentage > 50) return 'text-green-600';
    if (percentage > 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="w-full">
      {/* Timer bar */}
      <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden shadow-inner">
        {/* Progress fill */}
        <div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getColor()} rounded-full transition-all duration-100`}
          style={{ width: `${percentage}%` }}
        >
          {/* Animated shine */}
          {percentage > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shine" />
          )}
        </div>

        {/* Time display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-sm font-bold ${getTextColor()} drop-shadow`}>
            ⏱️ {Math.ceil(timeLeft)}s
          </span>
        </div>
      </div>

      {/* Warning pulse when low */}
      {percentage <= 25 && percentage > 0 && (
        <div className="mt-2 text-center">
          <span className="text-red-500 font-bold animate-pulse text-sm">
            ⚡ Hurry up! ⚡
          </span>
        </div>
      )}
    </div>
  );
}
