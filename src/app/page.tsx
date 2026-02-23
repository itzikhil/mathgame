'use client';

import { useEffect } from 'react';
import { Header } from '@/components/ui/Header';
import { WorldMap } from '@/components/map/WorldMap';
import { Sparkles } from '@/components/ui/Sparkles';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';
import { speechManager } from '@/lib/speech';
import Link from 'next/link';

export default function Home() {
  const { state } = useGame();

  // Greet the player on first load
  useEffect(() => {
    const hasGreeted = sessionStorage.getItem('hasGreeted');
    if (!hasGreeted && state.settings.speechEnabled) {
      setTimeout(() => {
        speechManager?.greet(state.playerName);
        sessionStorage.setItem('hasGreeted', 'true');
      }, 500);
    }
  }, [state.playerName, state.settings.speechEnabled]);

  return (
    <main className="min-h-screen relative overflow-hidden">
      <Sparkles count={15} />

      <Header />

      <div className="container mx-auto px-4 pb-8">
        {/* Title banner */}
        <div className="text-center mb-6">
          <h2 className="text-3xl md:text-4xl font-extrabold animate-rainbow">
            Choose Your Adventure!
          </h2>
          <p className="text-gray-600 mt-2">
            Click on a chapter to start practicing math!
          </p>
        </div>

        {/* World Map */}
        <div className="relative bg-gradient-to-b from-sky-100/50 to-green-100/50 rounded-3xl shadow-2xl border-4 border-white/50 overflow-hidden">
          {/* Sky decoration */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-sky-200/50 to-transparent" />

          {/* Sun */}
          <div className="absolute top-4 right-8 text-6xl animate-pulse">☀️</div>

          {/* Rainbow */}
          <div className="absolute top-16 left-1/4 w-48 h-24 opacity-40">
            <div className="w-full h-full rounded-t-full bg-gradient-to-r from-red-400 via-yellow-400 via-green-400 via-blue-400 to-purple-400" />
          </div>

          <WorldMap />

          {/* Ground decoration */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-green-200/50 to-transparent" />
        </div>

        {/* Quick actions */}
        <div className="flex justify-center gap-4 mt-8">
          <Link href={`/practice/${state.currentChapter}`}>
            <Button variant="primary" size="lg" className="animate-pulse-glow">
              ▶️ Continue Adventure
            </Button>
          </Link>

          {state.chapterProgress[state.currentChapter]?.questionsCompleted >=
            state.chapterProgress[state.currentChapter]?.questionsRequired && (
            <Link href={`/boss/${state.currentChapter}`}>
              <Button variant="success" size="lg">
                ⚔️ Boss Battle!
              </Button>
            </Link>
          )}
        </div>

        {/* Stats summary */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          <StatCard
            icon="📊"
            label="Total Questions"
            value={state.totalAttempted}
          />
          <StatCard
            icon="✅"
            label="Correct"
            value={state.totalCorrect}
          />
          <StatCard
            icon="🔥"
            label="Best Streak"
            value={state.bestStreak}
          />
          <StatCard
            icon="🏆"
            label="Chapters Cleared"
            value={state.unlockedChapters.length - 1}
          />
        </div>
      </div>
    </main>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 text-center shadow-lg border-2 border-white/50">
      <span className="text-3xl">{icon}</span>
      <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}
