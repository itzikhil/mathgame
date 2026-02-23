'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Chapter } from '@/types/game';
import { useGame } from '@/context/GameContext';
import { speechManager } from '@/lib/speech';
import { playVictorySound } from '@/lib/audio';
import { Button } from '@/components/ui/Button';
import { Sparkles } from '@/components/ui/Sparkles';

// Dynamically import Lottie to avoid SSR issues
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

// Placeholder celebration animation data (dancing unicorn style)
// In production, replace with actual Lottie JSON file
const celebrationAnimationData = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 60,
  w: 400,
  h: 400,
  nm: "Celebration",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Star",
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [100] }, { t: 30, s: [0] }, { t: 60, s: [100] }] },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 60, s: [360] }] },
        p: { a: 1, k: [{ t: 0, s: [200, 200] }, { t: 30, s: [200, 150] }, { t: 60, s: [200, 200] }] },
        s: { a: 1, k: [{ t: 0, s: [100, 100] }, { t: 30, s: [150, 150] }, { t: 60, s: [100, 100] }] }
      },
      shapes: [
        {
          ty: "sr",
          sy: 1,
          d: 1,
          pt: { a: 0, k: 5 },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 0 },
          ir: { a: 0, k: 40 },
          is: { a: 0, k: 0 },
          or: { a: 0, k: 80 },
          os: { a: 0, k: 0 }
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 0.8, 0, 1] },
          o: { a: 0, k: 100 }
        }
      ]
    }
  ]
};

interface ChapterCompleteProps {
  chapter: Chapter;
  stats: {
    correctAnswers: number;
    totalQuestions: number;
    coinsEarned: number;
    starsEarned: number;
    timeTaken?: number;
  };
}

export function ChapterComplete({ chapter, stats }: ChapterCompleteProps) {
  const router = useRouter();
  const { dispatch } = useGame();
  const [showContent, setShowContent] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // Play victory sound and speech
    playVictorySound();
    speechManager?.announceVictory(chapter.name);

    // Unlock next chapter
    if (chapter.id < 5) {
      dispatch({ type: 'UNLOCK_CHAPTER', payload: chapter.id + 1 });
    }

    // Mark boss as defeated
    dispatch({
      type: 'UPDATE_CHAPTER_PROGRESS',
      payload: {
        chapter: chapter.id,
        progress: { bossDefeated: true },
      },
    });

    // Award bonus stars
    dispatch({ type: 'ADD_STARS', payload: stats.starsEarned });

    // Show content after brief delay
    const showTimer = setTimeout(() => setShowContent(true), 500);

    return () => clearTimeout(showTimer);
  }, [chapter, dispatch, stats.starsEarned]);

  // Auto-redirect countdown
  useEffect(() => {
    if (!showContent) return;

    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          router.push('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [showContent, router]);

  const handleReturnNow = () => {
    router.push('/');
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-yellow-200 via-pink-200 to-purple-300 flex items-center justify-center p-4">
      <Sparkles count={40} />

      {/* Lottie animation background */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
        <div className="w-96 h-96">
          <Lottie
            animationData={celebrationAnimationData}
            loop={true}
            autoplay={true}
          />
        </div>
      </div>

      {/* Floating emojis */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {['🦄', '⭐', '🌈', '✨', '🎉', '💖', '👑', '🌟'].map((emoji, i) => (
          <div
            key={i}
            className="absolute animate-float text-4xl"
            style={{
              left: `${10 + (i * 12)}%`,
              top: `${20 + (i % 3) * 20}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + (i % 2)}s`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      {/* Main content card */}
      {showContent && (
        <div className="relative bg-white/95 backdrop-blur-sm rounded-3xl p-8 max-w-lg w-full shadow-2xl border-4 border-yellow-400 animate-bounce-slow">
          {/* Crown decoration */}
          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
            <span className="text-7xl animate-bounce">👑</span>
          </div>

          {/* Victory text */}
          <div className="text-center mt-6 mb-6">
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 animate-rainbow mb-2">
              CHAPTER COMPLETE!
            </h1>
            <p className="text-xl text-purple-600 font-bold">
              {chapter.name}
            </p>
          </div>

          {/* Boss defeated */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-2">🦄</div>
            <p className="text-lg text-gray-700">
              You woke up <span className="font-bold text-purple-600">{chapter.bossName}</span>!
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-100 rounded-2xl p-4 text-center">
              <span className="text-3xl">✅</span>
              <p className="text-2xl font-bold text-green-700">{stats.correctAnswers}/{stats.totalQuestions}</p>
              <p className="text-xs text-green-600">Correct</p>
            </div>
            <div className="bg-yellow-100 rounded-2xl p-4 text-center">
              <span className="text-3xl">🪙</span>
              <p className="text-2xl font-bold text-yellow-700">+{stats.coinsEarned}</p>
              <p className="text-xs text-yellow-600">Coins</p>
            </div>
            <div className="bg-purple-100 rounded-2xl p-4 text-center">
              <span className="text-3xl">⭐</span>
              <p className="text-2xl font-bold text-purple-700">+{stats.starsEarned}</p>
              <p className="text-xs text-purple-600">Stars</p>
            </div>
            <div className="bg-blue-100 rounded-2xl p-4 text-center">
              <span className="text-3xl">🗺️</span>
              <p className="text-2xl font-bold text-blue-700">
                {chapter.id < 5 ? `Ch. ${chapter.id + 1}` : 'All!'}
              </p>
              <p className="text-xs text-blue-600">
                {chapter.id < 5 ? 'Unlocked!' : 'Complete!'}
              </p>
            </div>
          </div>

          {/* Next chapter preview */}
          {chapter.id < 5 && (
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 mb-6 text-center">
              <p className="text-sm text-purple-600 mb-1">Next Adventure:</p>
              <p className="font-bold text-purple-800">
                {chapter.id === 1 && '💎 The Crystal Caves'}
                {chapter.id === 2 && '🌈 Rainbow Falls'}
                {chapter.id === 3 && '🦄 The Unicorn Meadow'}
                {chapter.id === 4 && '🏰 The Starlight Palace'}
              </p>
            </div>
          )}

          {/* Return button */}
          <div className="text-center">
            <Button variant="primary" size="lg" onClick={handleReturnNow} className="mb-2">
              🗺️ Return to Map
            </Button>
            <p className="text-sm text-gray-500">
              Auto-return in {countdown}s...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
