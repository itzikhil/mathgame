'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';

interface AnswerInputProps {
  onSubmit: (answer: number) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  isCorrect?: boolean | null;
}

export function AnswerInput({ onSubmit, disabled, autoFocus = true, isCorrect }: AnswerInputProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on mount and when re-enabled
  useEffect(() => {
    if (autoFocus && !disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus, disabled]);

  // Clear input when disabled changes (new question)
  useEffect(() => {
    if (!disabled) {
      setValue('');
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [disabled]);

  const handleSubmit = () => {
    if (disabled || value === '') return;

    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      onSubmit(numValue);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers
    const newValue = e.target.value.replace(/[^0-9]/g, '');
    // Limit to 3 digits (max answer is ~200)
    if (newValue.length <= 3) {
      setValue(newValue);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Input container */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="?"
          autoComplete="off"
          className={`
            w-48 h-24 text-center text-5xl font-bold
            bg-white/90 backdrop-blur-sm
            border-4 rounded-2xl
            outline-none transition-all duration-200
            placeholder:text-gray-300
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${isCorrect === null ? 'border-purple-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-200' : ''}
            ${isCorrect === true ? 'border-green-400 bg-green-50 animate-pulse' : ''}
            ${isCorrect === false ? 'border-red-400 bg-red-50 animate-shake' : ''}
            focus:scale-105
          `}
          style={{
            caretColor: '#9333ea',
          }}
        />

        {/* Sparkle decorations */}
        <span className="absolute -top-2 -left-2 text-xl animate-pulse">✨</span>
        <span className="absolute -top-2 -right-2 text-xl animate-pulse" style={{ animationDelay: '0.3s' }}>✨</span>
        <span className="absolute -bottom-2 -left-2 text-xl animate-pulse" style={{ animationDelay: '0.6s' }}>✨</span>
        <span className="absolute -bottom-2 -right-2 text-xl animate-pulse" style={{ animationDelay: '0.9s' }}>✨</span>
      </div>

      {/* Submit button */}
      <Button
        variant="success"
        size="lg"
        onClick={handleSubmit}
        disabled={disabled || value === ''}
        className="min-w-48"
      >
        ✅ Check Answer
      </Button>

      {/* Keyboard hint */}
      <p className="text-sm text-gray-500">
        Type your answer and press <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">Enter</kbd>
      </p>
    </div>
  );
}
