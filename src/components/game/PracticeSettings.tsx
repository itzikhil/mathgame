'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Chapter } from '@/types/game';
import { speechManager } from '@/lib/speech';

export interface PracticeOptions {
  timerEnabled: boolean;
  hardModeEnabled: boolean;
  timerSeconds: number;
}

interface PracticeSettingsProps {
  chapter: Chapter;
  onStart: (options: PracticeOptions) => void;
  onCancel: () => void;
}

export function PracticeSettings({ chapter, onStart, onCancel }: PracticeSettingsProps) {
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [hardModeEnabled, setHardModeEnabled] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(15);

  const handleStart = () => {
    speechManager?.speak(
      hardModeEnabled
        ? "Challenge mode activated! Let's do this!"
        : "Let's start practicing!"
    );
    onStart({ timerEnabled, hardModeEnabled, timerSeconds });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />

      {/* Modal */}
      <div className="relative bg-gradient-to-b from-white to-purple-50 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-purple-200">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-2">{chapter.icon}</div>
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
            {chapter.name}
          </h2>
          <p className="text-gray-600 text-sm mt-1">Choose your practice settings</p>
        </div>

        {/* Settings */}
        <div className="space-y-4 mb-6">
          {/* Timer Mode Toggle */}
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⏱️</span>
                <div>
                  <h3 className="font-bold text-gray-800">Timer Mode</h3>
                  <p className="text-xs text-gray-500">Race against the clock!</p>
                </div>
              </div>
              <ToggleSwitch
                enabled={timerEnabled}
                onChange={setTimerEnabled}
                color="blue"
              />
            </div>

            {/* Timer duration selector */}
            {timerEnabled && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600 mb-2">Time per question:</p>
                <div className="flex gap-2">
                  {[10, 15, 20, 30].map(seconds => (
                    <button
                      key={seconds}
                      onClick={() => setTimerSeconds(seconds)}
                      className={`
                        flex-1 py-2 rounded-xl font-bold text-sm transition-all
                        ${timerSeconds === seconds
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }
                      `}
                    >
                      {seconds}s
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Hard Mode Toggle */}
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🔥</span>
                <div>
                  <h3 className="font-bold text-gray-800">Hard Mode</h3>
                  <p className="text-xs text-gray-500">Bigger numbers, more challenge!</p>
                </div>
              </div>
              <ToggleSwitch
                enabled={hardModeEnabled}
                onChange={setHardModeEnabled}
                color="orange"
              />
            </div>

            {hardModeEnabled && (
              <div className="mt-3 p-2 bg-orange-50 rounded-xl">
                <p className="text-xs text-orange-700">
                  ⚠️ Problems will always cross the tens barrier!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rewards info */}
        <div className="bg-yellow-50 rounded-2xl p-4 mb-6">
          <h4 className="font-bold text-yellow-800 text-sm mb-2">🏆 Bonus Rewards:</h4>
          <ul className="text-xs text-yellow-700 space-y-1">
            {timerEnabled && <li>• Timer Mode: +2 bonus coins per correct answer!</li>}
            {hardModeEnabled && <li>• Hard Mode: +3 bonus coins per correct answer!</li>}
            {!timerEnabled && !hardModeEnabled && <li>• Enable challenges for bonus coins!</li>}
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <Button variant="secondary" size="md" onClick={onCancel} className="flex-1">
            ← Back
          </Button>
          <Button variant="primary" size="md" onClick={handleStart} className="flex-1 animate-pulse-glow">
            ▶️ Start!
          </Button>
        </div>
      </div>
    </div>
  );
}

// Toggle Switch Component
interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  color: 'blue' | 'orange' | 'green';
}

function ToggleSwitch({ enabled, onChange, color }: ToggleSwitchProps) {
  const colors = {
    blue: 'bg-blue-500',
    orange: 'bg-orange-500',
    green: 'bg-green-500',
  };

  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`
        relative w-14 h-8 rounded-full transition-all duration-300
        ${enabled ? colors[color] : 'bg-gray-300'}
      `}
    >
      <div
        className={`
          absolute top-1 w-6 h-6 bg-white rounded-full shadow-md
          transition-all duration-300
          ${enabled ? 'left-7' : 'left-1'}
        `}
      />
    </button>
  );
}
