'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import { getChapter } from '@/lib/chapters';
import { generateProblem, getDifficultyForChapter, checkAnswer } from '@/lib/math';
import { MathProblem } from '@/types/game';
import { speechManager } from '@/lib/speech';
import { playCorrectSound, playWrongSound, playStreakSound, playCoinSound } from '@/lib/audio';

import { Header } from '@/components/ui/Header';
import { Sparkles } from '@/components/ui/Sparkles';
import { ProblemCard } from '@/components/game/ProblemCard';
import { AnswerInput } from '@/components/game/AnswerInput';
import { ProgressBar } from '@/components/game/ProgressBar';
import { CelebrationOverlay } from '@/components/game/CelebrationOverlay';
import { BossUnlockedModal } from '@/components/game/BossUnlockedModal';
import { PracticeSettings, PracticeOptions } from '@/components/game/PracticeSettings';
import { QuestionTimer } from '@/components/game/QuestionTimer';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const QUESTIONS_TO_UNLOCK_BOSS = 10;

type GamePhase = 'settings' | 'playing';

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const chapterId = Number(params.chapterId);
  const chapter = getChapter(chapterId);

  const { state, handleCorrectAnswer, handleWrongAnswer, dispatch } = useGame();

  // Game settings
  const [phase, setPhase] = useState<GamePhase>('settings');
  const [practiceOptions, setPracticeOptions] = useState<PracticeOptions>({
    timerEnabled: false,
    hardModeEnabled: false,
    timerSeconds: 15,
  });

  // Game state
  const [problem, setProblem] = useState<MathProblem | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showStreakCelebration, setShowStreakCelebration] = useState(false);
  const [showBossModal, setShowBossModal] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [coinsEarnedThisSession, setCoinsEarnedThisSession] = useState(0);

  // Generate a new problem
  const generateNewProblem = useCallback(() => {
    const difficulty = getDifficultyForChapter(chapterId);
    const newProblem = generateProblem({
      difficulty,
      hardMode: practiceOptions.hardModeEnabled,
    });

    setProblem(newProblem);
    setIsCorrect(null);
    setIsTransitioning(false);
    setTimerResetKey(prev => prev + 1);
  }, [chapterId, practiceOptions.hardModeEnabled]);

  // Handle starting the practice
  const handleStartPractice = (options: PracticeOptions) => {
    setPracticeOptions(options);
    setPhase('playing');
    dispatch({ type: 'SET_CURRENT_CHAPTER', payload: chapterId });

    // Generate first problem after a brief delay
    setTimeout(() => {
      const difficulty = getDifficultyForChapter(chapterId);
      const newProblem = generateProblem({
        difficulty,
        hardMode: options.hardModeEnabled,
      });
      setProblem(newProblem);
      setTimerResetKey(prev => prev + 1);
    }, 100);
  };

  // Handle answer submission
  const handleAnswerSubmit = (answer: number) => {
    if (isTransitioning || isCorrect !== null) return;

    const correct = checkAnswer(problem!, answer);
    setIsCorrect(correct);

    if (correct) {
      // Correct answer!
      playCorrectSound();
      playCoinSound();

      const newStreak = state.currentStreak + 1;
      const isStreakMilestone = newStreak === 3 || newStreak === 5 || newStreak === 10;

      // Calculate bonus coins
      let bonusCoins = 5;
      if (practiceOptions.timerEnabled) bonusCoins += 2;
      if (practiceOptions.hardModeEnabled) bonusCoins += 3;

      handleCorrectAnswer(bonusCoins);
      setCoinsEarnedThisSession(prev => prev + bonusCoins * (newStreak >= 3 ? 2 : 1));

      // Update chapter progress
      const newSessionCorrect = sessionCorrect + 1;
      setSessionCorrect(newSessionCorrect);

      dispatch({
        type: 'UPDATE_CHAPTER_PROGRESS',
        payload: {
          chapter: chapterId,
          progress: {
            questionsCompleted: Math.min(
              state.chapterProgress[chapterId].questionsCompleted + 1,
              state.chapterProgress[chapterId].questionsRequired
            ),
          },
        },
      });

      // Show celebration
      if (isStreakMilestone) {
        playStreakSound();
        setShowStreakCelebration(true);
        speechManager?.announceStreak(newStreak);
      } else {
        setShowCelebration(true);
        speechManager?.praiseCorrect();
      }

      // Check if boss should be unlocked
      if (newSessionCorrect >= QUESTIONS_TO_UNLOCK_BOSS && !state.chapterProgress[chapterId]?.bossDefeated) {
        setTimeout(() => {
          setShowBossModal(true);
        }, 1500);
      } else {
        // Load next question after delay
        setIsTransitioning(true);
        setTimeout(() => {
          generateNewProblem();
        }, 1500);
      }
    } else {
      // Wrong answer
      playWrongSound();
      handleWrongAnswer();
      speechManager?.encourageWrong();

      // Allow retry after brief pause
      setTimeout(() => {
        setIsCorrect(null);
      }, 1000);
    }
  };

  // Handle timer running out
  const handleTimeUp = useCallback(() => {
    if (isTransitioning || isCorrect !== null) return;

    setIsCorrect(false);
    playWrongSound();
    handleWrongAnswer();
    speechManager?.speak("Time's up! Let's try the next one!");

    // Move to next question
    setIsTransitioning(true);
    setTimeout(() => {
      generateNewProblem();
    }, 1500);
  }, [isTransitioning, isCorrect, handleWrongAnswer, generateNewProblem]);

  // Handle celebration complete
  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    setShowStreakCelebration(false);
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

  // Settings phase
  if (phase === 'settings') {
    return (
      <main className={`min-h-screen relative overflow-hidden bg-gradient-to-b ${chapter.backgroundColor}`}>
        <Sparkles count={12} />
        <PracticeSettings
          chapter={chapter}
          onStart={handleStartPractice}
          onCancel={() => router.push('/')}
        />
      </main>
    );
  }

  return (
    <main className={`min-h-screen relative overflow-hidden bg-gradient-to-b ${chapter.backgroundColor}`}>
      <Sparkles count={12} />

      {/* Celebration overlays */}
      <CelebrationOverlay
        show={showCelebration}
        onComplete={handleCelebrationComplete}
      />
      <CelebrationOverlay
        show={showStreakCelebration}
        isStreak
        onComplete={handleCelebrationComplete}
      />

      {/* Boss unlocked modal */}
      <BossUnlockedModal
        show={showBossModal}
        chapter={chapter}
        onClose={() => {
          setShowBossModal(false);
          generateNewProblem();
        }}
      />

      {/* Header */}
      <Header showBackButton title={chapter.name} />

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Chapter info with mode badges */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-2 shadow-lg">
            <span className="text-3xl">{chapter.icon}</span>
            <span className="font-bold text-gray-700">{chapter.name}</span>
            {practiceOptions.timerEnabled && (
              <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">⏱️ Timer</span>
            )}
            {practiceOptions.hardModeEnabled && (
              <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full">🔥 Hard</span>
            )}
          </div>
        </div>

        {/* Timer (if enabled) */}
        {practiceOptions.timerEnabled && problem && (
          <div className="mb-4">
            <QuestionTimer
              duration={practiceOptions.timerSeconds}
              isRunning={!isTransitioning && isCorrect === null}
              onTimeUp={handleTimeUp}
              onReset={timerResetKey}
            />
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-6 bg-white/60 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
          <ProgressBar
            current={sessionCorrect}
            total={QUESTIONS_TO_UNLOCK_BOSS}
            label="Progress to Boss Battle"
          />
        </div>

        {/* Problem card */}
        {problem && (
          <div className="mb-8">
            <ProblemCard problem={problem} chapterIcon={chapter.icon} />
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

        {/* Stats row */}
        <div className="flex justify-center gap-4 flex-wrap">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg text-center">
            <p className="text-xs text-gray-500">Session Score</p>
            <p className="text-2xl font-bold text-purple-600">{sessionCorrect}</p>
          </div>

          {state.currentStreak > 0 && (
            <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg text-center">
              <p className="text-xs text-gray-500">Current Streak</p>
              <p className="text-2xl font-bold text-orange-500">
                🔥 {state.currentStreak}
              </p>
            </div>
          )}

          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg text-center">
            <p className="text-xs text-gray-500">Session Coins</p>
            <p className="text-2xl font-bold text-yellow-600">
              🪙 +{coinsEarnedThisSession}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
