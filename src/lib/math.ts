import { MathProblem } from '@/types/game';

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export interface ProblemOptions {
  difficulty?: 'easy' | 'medium' | 'hard';
  hardMode?: boolean;
}

export function generateProblem(options: ProblemOptions = {}): MathProblem {
  const { difficulty = 'easy', hardMode = false } = options;
  const operation = Math.random() > 0.5 ? '+' : '-';
  let operand1: number;
  let operand2: number;

  // Hard mode increases difficulty: always crosses tens, larger numbers
  const effectiveDifficulty = hardMode
    ? (difficulty === 'easy' ? 'medium' : 'hard')
    : difficulty;

  switch (effectiveDifficulty) {
    case 'easy':
      // Numbers up to 50, may cross tens
      if (operation === '+') {
        operand1 = randomInt(10, 40);
        operand2 = randomInt(5, Math.min(50 - operand1, 30));
      } else {
        operand1 = randomInt(20, 50);
        operand2 = randomInt(5, Math.min(operand1 - 5, 25));
      }
      break;

    case 'medium':
      // Numbers up to 80, crosses tens barrier
      if (operation === '+') {
        operand1 = randomInt(20, 60);
        operand2 = randomInt(10, Math.min(80 - operand1, 40));
        // Ensure it crosses tens barrier (always in hard mode)
        if ((hardMode || Math.random() > 0.5) && (operand1 % 10) + (operand2 % 10) < 10) {
          operand2 = 10 - (operand1 % 10) + randomInt(1, 15);
        }
      } else {
        operand1 = randomInt(30, 80);
        operand2 = randomInt(10, Math.min(operand1 - 10, 35));
        // Force crossing tens in hard mode
        if (hardMode && (operand1 % 10) >= (operand2 % 10)) {
          operand2 = (operand1 % 10) + randomInt(1, 10);
        }
      }
      break;

    case 'hard':
      // Numbers up to 100, always crosses tens barrier
      if (operation === '+') {
        operand1 = randomInt(30, 70);
        operand2 = randomInt(15, 100 - operand1);
        // Ensure it crosses tens barrier
        if ((operand1 % 10) + (operand2 % 10) < 10) {
          operand2 = 10 - (operand1 % 10) + randomInt(5, 20);
          if (operand1 + operand2 > 100) {
            operand2 = 100 - operand1;
          }
        }
      } else {
        operand1 = randomInt(40, 100);
        operand2 = randomInt(15, operand1 - 10);
        // Ensure it crosses tens barrier
        if ((operand1 % 10) >= (operand2 % 10)) {
          operand2 = (operand1 % 10) + randomInt(1, 15);
          if (operand2 > operand1 - 5) operand2 = operand1 - randomInt(5, 15);
        }
      }
      break;
  }

  // Ensure operand2 is always positive and valid for subtraction
  if (operand2 <= 0) operand2 = randomInt(5, 15);
  if (operation === '-' && operand2 > operand1) {
    [operand1, operand2] = [operand2, operand1];
  }

  const answer = operation === '+' ? operand1 + operand2 : operand1 - operand2;

  return {
    id: generateId(),
    operand1,
    operand2,
    operation,
    answer,
    difficulty,
  };
}

export function formatProblem(problem: MathProblem): string {
  return `${problem.operand1} ${problem.operation} ${problem.operand2} = ?`;
}

export function formatProblemForSpeech(problem: MathProblem): string {
  const opWord = problem.operation === '+' ? 'plus' : 'minus';
  return `What is ${problem.operand1} ${opWord} ${problem.operand2}?`;
}

export function checkAnswer(problem: MathProblem, answer: number): boolean {
  return problem.answer === answer;
}

export function generateChoices(problem: MathProblem, count = 4): number[] {
  const choices = new Set<number>([problem.answer]);
  const answer = problem.answer;

  // Generate plausible wrong answers based on common mistakes
  const plausibleOffsets: number[] = [];

  // Off-by-one errors
  plausibleOffsets.push(-1, 1);

  // Off-by-ten errors (forgetting to carry/borrow)
  plausibleOffsets.push(-10, 10);

  // Swapped operand mistakes
  if (problem.operation === '-') {
    const swappedAnswer = problem.operand2 - problem.operand1;
    if (swappedAnswer > 0 && swappedAnswer !== answer) {
      plausibleOffsets.push(swappedAnswer - answer);
    }
  }

  // Near misses
  plausibleOffsets.push(-2, 2, -5, 5);

  // Digit confusion (off by 9 or 11)
  plausibleOffsets.push(-9, 9, -11, 11);

  // Shuffle offsets for variety
  const shuffledOffsets = plausibleOffsets.sort(() => Math.random() - 0.5);

  for (const offset of shuffledOffsets) {
    if (choices.size >= count) break;

    const wrongAnswer = answer + offset;

    // Ensure wrong answer is valid (positive, reasonable range)
    if (wrongAnswer > 0 && wrongAnswer <= 110 && wrongAnswer !== answer) {
      choices.add(wrongAnswer);
    }
  }

  // If still need more choices, add random nearby numbers
  while (choices.size < count) {
    const randomOffset = randomInt(-15, 15);
    const wrongAnswer = answer + randomOffset;

    if (wrongAnswer > 0 && wrongAnswer <= 110 && wrongAnswer !== answer) {
      choices.add(wrongAnswer);
    }
  }

  // Shuffle the final choices
  return Array.from(choices).sort(() => Math.random() - 0.5);
}

export function getDifficultyForChapter(chapter: number): 'easy' | 'medium' | 'hard' {
  if (chapter <= 2) return 'easy';
  if (chapter <= 4) return 'medium';
  return 'hard';
}
