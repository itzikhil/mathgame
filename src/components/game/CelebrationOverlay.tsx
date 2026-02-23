'use client';

import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  delay: number;
  size: number;
}

interface CelebrationOverlayProps {
  show: boolean;
  isStreak?: boolean;
  onComplete?: () => void;
}

const emojis = ['⭐', '✨', '🌟', '💫', '🦄', '🌈', '💖', '🎉'];
const streakEmojis = ['🔥', '⚡', '💥', '🌟', '✨', '🎆', '🎇', '💫'];

export function CelebrationOverlay({ show, isStreak = false, onComplete }: CelebrationOverlayProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (show) {
      const particleEmojis = isStreak ? streakEmojis : emojis;
      const newParticles: Particle[] = [];
      const count = isStreak ? 30 : 20;

      for (let i = 0; i < count; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          emoji: particleEmojis[Math.floor(Math.random() * particleEmojis.length)],
          delay: Math.random() * 0.5,
          size: Math.random() * 20 + 20,
        });
      }

      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [show, isStreak, onComplete]);

  if (!show || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute animate-celebration"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            fontSize: particle.size,
            animationDelay: `${particle.delay}s`,
          }}
        >
          {particle.emoji}
        </div>
      ))}

      {/* Center message for streaks */}
      {isStreak && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-500 to-yellow-500 animate-bounce drop-shadow-lg">
            🔥 STREAK! 🔥
          </div>
        </div>
      )}
    </div>
  );
}
