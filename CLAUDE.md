# CLAUDE.md - Lyri's Magical Pony Kingdom

## Project Overview
A web-based, gamified math application for a 2nd-grade student named Lyri. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Workflow Rules

### File Organization
- Keep this file lean (max 500 lines)
- Move complex logic into Skills loaded on demand:
  - `skills/math-generation.md` - Math problem generation logic
  - `skills/state-management.md` - Complex state patterns
  - `skills/audio-system.md` - Audio manager details
- Maintain consistent prompt order: fixed content first, dynamic content last

### Code Standards
- Use TypeScript strict mode
- Prefer functional components with hooks
- Use Tailwind CSS for styling (no CSS modules)
- Keep components small and focused
- Use `@/` import alias for all internal imports

### Project Structure
```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # World Map (main menu)
│   ├── practice/          # Practice questions
│   ├── boss/              # Boss quiz battles
│   └── shop/              # Pony shop/stable
├── components/
│   ├── ui/                # Reusable UI components
│   ├── game/              # Game-specific components
│   └── map/               # World map components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and helpers
│   ├── audio.ts          # Audio manager
│   ├── speech.ts         # Text-to-speech
│   ├── storage.ts        # LocalStorage wrapper
│   └── math.ts           # Math problem generation
├── types/                 # TypeScript types
└── context/              # React context providers
```

## Game Design

### Theme: "Lyri's Magical Pony Kingdom"
- Visuals: Unicorns, ponies, rainbows, sparkles, pastel colors
- UI: Bouncy, playful animations with Tailwind

### Core Mechanics
1. **World Map**: Visual map with locked/unlocked chapters
2. **Chapters**:
   - The Sparkle Forest (Chapter 1 - unlocked)
   - The Crystal Caves (Chapter 2)
   - Rainbow Falls (Chapter 3)
   - The Unicorn Meadow (Chapter 4)
   - The Starlight Palace (Chapter 5)

3. **Progression**:
   - Complete practice questions in each chapter
   - Pass Boss Quiz (10 questions) to unlock next area
   - Boss battles have themes (wake sleeping unicorn, etc.)

### Math Level (2nd Grade)
- Addition up to 100
- Subtraction up to 100
- Crossing tens barrier included
- Visual aids when needed

### Rewards System
- **Rainbow Coins**: Primary currency
- **Stars**: Bonus achievements
- **Streaks**: 3+ correct = celebration + double coins
- **Shop Items**: Pony outfits, stable decorations

### Audio System
- Text-to-Speech: Greet by name, read rules, verbal praise
- Ambient sounds per chapter
- Sound effects for actions

## State Shape
```typescript
interface GameState {
  playerName: string;
  currentChapter: number;
  unlockedChapters: number[];
  rainbowCoins: number;
  stars: number;
  currentStreak: number;
  bestStreak: number;
  totalCorrect: number;
  totalAttempted: number;
  inventory: InventoryItem[];
  ponyOutfit: string;
  stableDecorations: string[];
  chapterProgress: Record<number, ChapterProgress>;
  settings: GameSettings;
}
```

## Color Palette (Tailwind)
```
Primary Pink: #FFB6C1 (pink-300)
Soft Purple: #DDA0DD (purple-300)
Sky Blue: #87CEEB (sky-300)
Mint Green: #98FB98 (green-300)
Sunshine Yellow: #FFFACD (yellow-200)
Coral: #FF7F7F (red-300)
```

## Commands
```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run lint    # Run ESLint
```

## Notes
- LocalStorage key: `lyri-pony-kingdom-save`
- Always test with audio muted option available
- Ensure all text has TTS support
