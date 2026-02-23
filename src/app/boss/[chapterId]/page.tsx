'use client';

import { useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import { getChapter } from '@/lib/chapters';
import { generateProblem, getDifficultyForChapter, checkAnswer } from '@/lib/math';
import { MathProblem } from '@/types/game';
import { speechManager } from '@/lib/speech';
import { playCorrectSound, playWrongSound } from '@/lib/audio';

import { Header } from '@/components/ui/Header';
import { Sparkles } from '@/components/ui/Sparkles';
import { ProblemCard } from '@/components/game/ProblemCard';
import { AnswerInput } from '@/components/game/AnswerInput';
import { CelebrationOverlay } from '@/components/game/CelebrationOverlay';
import { ChapterComplete } from '@/components/game/ChapterComplete';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const BOSS_QUESTIONS = 10;

type BossPhase = 'intro' | 'battle' | 'victory' | 'defeat';

export default function BossPage() {
  const params = useParams();
  const router = useRouter();
  const chapterId = Number(params.chapterId);
  const chapter = getChapter(chapterId);

  const { state, handleCorrectAnswer, handleWrongAnswer } = useGame();

  const [phase, setPhase] = useState<BossPhase>('intro');
  const [problem, setProblem] = useState<MathProblem | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [bossAwakeLevel, setBossAwakeLevel] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  // Generate a new problem
  const generateNewProblem = useCallback(() => {
    const difficulty = getDifficultyForChapter(chapterId);
    // Boss battles always use slightly harder problems
    const newProblem = generateProblem({
      difficulty,
      hardMode: true,
    });

    setProblem(newProblem);
    setIsCorrect(null);
    setIsTransitioning(false);
  }, [chapterId]);

  // Start the battle
  const startBattle = () => {
    setPhase('battle');
    generateNewProblem();
    speechManager?.announceBossStart(chapter?.bossName || 'the boss');
  };

  // Handle answer submission
  const handleAnswerSubmit = (answer: number) => {
    if (isTransitioning || isCorrect !== null) return;

    const correct = checkAnswer(problem!, answer);
    setIsCorrect(correct);

    if (correct) {
      playCorrectSound();
      handleCorrectAnswer(10); // Boss gives more coins

      const newCorrectCount = correctCount + 1;
      setCorrectCount(newCorrectCount);
      setBossAwakeLevel((newCorrectCount / BOSS_QUESTIONS) * 100);
      setCoinsEarned(prev => prev + 10);

      // Hype messages during battle
      if (newCorrectCount === 3) {
        speechManager?.speak("You're doing amazing! Keep going!");
      } else if (newCorrectCount === 5) {
        speechManager?.speak("Halfway there! You've got this!");
      } else if (newCorrectCount === 7) {
        speechManager?.speak("Almost there! Just a few more!");
      } else if (newCorrectCount === 9) {
        speechManager?.speak("One more! You can do it!");
      } else {
        speechManager?.praiseCorrect();
      }

      setShowCelebration(true);

      // Check for victory
      if (newCorrectCount >= BOSS_QUESTIONS) {
        setTimeout(() => {
          setPhase('victory');
        }, 1500);
      } else {
        // Load next question after delay
        setIsTransitioning(true);
        setTimeout(() => {
          generateNewProblem();
        }, 1500);
      }
    } else {
      playWrongSound();
      handleWrongAnswer();

      const newWrongCount = wrongCount + 1;
      setWrongCount(newWrongCount);

      speechManager?.encourageWrong();

      // Check for defeat (3 wrong = fail)
      if (newWrongCount >= 3) {
        setTimeout(() => {
          setPhase('defeat');
          speechManager?.speak("Oh no! Let's practice more and try again!");
        }, 1000);
      } else {
        // Allow retry after brief pause
        setTimeout(() => {
          setIsCorrect(null);
        }, 1000);
      }
    }
  };

  // If chapter doesn't exist, show error
  if (!chapter) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-gray-600 mb-4">Chapter not found!</p>
          <Link href="/">
            <Button variant="primary">Back to Map</Button>
          </Link>
        </div>
      </main>
    );
  }

  // Victory phase - show ChapterComplete component with Lottie
  if (phase === 'victory') {
    return (
      <ChapterComplete
        chapter={chapter}
        stats={{
          correctAnswers: correctCount,
          totalQuestions: BOSS_QUESTIONS,
          coinsEarned: coinsEarned,
          starsEarned: 5,
        }}
      />
    );
  }

  return (
    <main className={`min-h-screen relative overflow-hidden bg-gradient-to-b ${chapter.backgroundColor}`}>
      <Sparkles count={12} />

      {/* Celebration overlay */}
      <CelebrationOverlay
        show={showCelebration}
        onComplete={() => setShowCelebration(false)}
      />

      <Header showBackButton title={`Boss Battle: ${chapter.bossName}`} />

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* INTRO PHASE */}
        {phase === 'intro' && (
          <div className="text-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border-4 border-white/50 mb-8">
              {/* Boss character */}
              <div className="relative mb-6">
                <div className="text-9xl animate-bounce-slow">🦄</div>
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                  <span className="text-4xl">💤</span>
                </div>
              </div>

              <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-4">
                {chapter.bossName}
              </h2>

              <p className="text-lg text-gray-600 mb-6">
                {chapter.bossDescription}
              </p>

              <div className="bg-purple-100 rounded-2xl p-4 mb-6">
                <h3 className="font-bold text-purple-800 mb-2">Boss Rules:</h3>
                <ul className="text-left text-purple-700 space-y-1">
                  <li>🎯 Answer {BOSS_QUESTIONS} questions correctly to win!</li>
                  <li>❌ You can only make 3 mistakes</li>
                  <li>🪙 Each correct answer gives you 10 coins!</li>
                  <li>⭐ Victory awards 5 bonus stars!</li>
                  <li>⌨️ Type your answer and press Enter!</li>
                </ul>
              </div>

              <Button variant="success" size="lg" onClick={startBattle} className="animate-pulse-glow">
                ⚔️ Start Boss Battle!
              </Button>
            </div>
          </div>
        )}

        {/* BATTLE PHASE */}
        {phase === 'battle' && (
          <>
            {/* Boss status bar */}
            <div className="mb-6 bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">🦄</span>
                  <span className="font-bold text-gray-700">{chapter.bossName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-green-600 font-bold">✅ {correctCount}/{BOSS_QUESTIONS}</span>
                  <span className="text-red-500 font-bold">❌ {wrongCount}/3</span>
                </div>
              </div>

              {/* Wake-up progress bar */}
              <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-400 via-pink-400 to-yellow-400 rounded-full transition-all duration-500"
                  style={{ width: `${bossAwakeLevel}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-700 drop-shadow">
                    {bossAwakeLevel < 50 ? '💤 Sleeping...' : bossAwakeLevel < 100 ? '😴 Waking up...' : '🌟 Awake!'}
                  </span>
                </div>
              </div>
            </div>

            {/* Problem card */}
            {problem && (
              <div className="mb-8">
                <ProblemCard problem={problem} chapterIcon="⚔️" />
              </div>
            )}

            {/* Answer input */}
            <div className="mb-8 flex justify-center">
              <AnswerInput
                onSubmit={handleAnswerSubmit}
                disabled={isTransitioning}
                isCorrect={isCorrect}
              />
            </div>

            {/* Lives remaining */}
            <div className="flex justify-center gap-2 mb-4">
              {[0, 1, 2].map(i => (
                <span
                  key={i}
                  className={`text-3xl transition-all duration-300 ${
                    i < 3 - wrongCount ? 'opacity-100 scale-100' : 'opacity-30 scale-75'
                  }`}
                >
                  ❤️
                </span>
              ))}
            </div>
          </>
        )}

        {/* DEFEAT PHASE */}
        {phase === 'defeat' && (
          <div className="text-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border-4 border-gray-300 mb-8">
              {/* Sad unicorn */}
              <div className="relative mb-6">
                <div className="text-9xl opacity-50">🦄</div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="text-6xl">💤</span>
                </div>
              </div>

              <h2 className="text-3xl font-extrabold text-gray-600 mb-4">
                Oh no!
              </h2>

              <p className="text-lg text-gray-600 mb-2">
                {chapter.bossName} went back to sleep...
              </p>

              <p className="text-md text-gray-500 mb-6">
                Don&apos;t worry! Practice makes perfect. You got {correctCount} correct!
              </p>

              <div className="flex flex-col gap-3">
                <Link href={`/practice/${chapterId}`}>
                  <Button variant="primary" size="lg" className="w-full">
                    📚 Practice More
                  </Button>
                </Link>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setPhase('intro');
                    setCorrectCount(0);
                    setWrongCount(0);
                    setBossAwakeLevel(0);
                    setCoinsEarned(0);
                  }}
                >
                  🔄 Try Again
                </Button>

                <Link href="/">
                  <Button variant="warning" size="sm" className="w-full">
                    🗺️ Back to Map
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
