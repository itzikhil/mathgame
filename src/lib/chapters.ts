import { Chapter } from '@/types/game';

export const chapters: Chapter[] = [
  {
    id: 1,
    name: 'The Sparkle Forest',
    description: 'A magical forest filled with glowing fireflies and friendly woodland creatures.',
    icon: '🌲',
    backgroundColor: 'from-green-200 to-emerald-300',
    questionsRequired: 10,
    bossName: 'Sleepy Sparkle the Unicorn',
    bossDescription: 'Wake up Sleepy Sparkle by answering 10 questions!',
    ambientSound: 'forest-ambient',
  },
  {
    id: 2,
    name: 'The Crystal Caves',
    description: 'Deep underground caves where crystals glow in rainbow colors.',
    icon: '💎',
    backgroundColor: 'from-purple-200 to-indigo-300',
    questionsRequired: 12,
    bossName: 'Crystal the Cave Pony',
    bossDescription: 'Help Crystal find her way out of the cave!',
    ambientSound: 'cave-ambient',
  },
  {
    id: 3,
    name: 'Rainbow Falls',
    description: 'Beautiful waterfalls that create permanent rainbows in the mist.',
    icon: '🌈',
    backgroundColor: 'from-blue-200 to-cyan-300',
    questionsRequired: 15,
    bossName: 'Rainbow Splash',
    bossDescription: 'Paint the rainbow with Rainbow Splash!',
    ambientSound: 'waterfall-ambient',
  },
  {
    id: 4,
    name: 'The Unicorn Meadow',
    description: 'A peaceful meadow where unicorns come to play and graze.',
    icon: '🦄',
    backgroundColor: 'from-pink-200 to-rose-300',
    questionsRequired: 18,
    bossName: 'Princess Stardust',
    bossDescription: 'Dance with Princess Stardust under the stars!',
    ambientSound: 'meadow-ambient',
  },
  {
    id: 5,
    name: 'The Starlight Palace',
    description: 'The magical palace in the clouds where the Pony Queen lives.',
    icon: '🏰',
    backgroundColor: 'from-yellow-200 to-amber-300',
    questionsRequired: 20,
    bossName: 'Queen Celestia',
    bossDescription: 'Meet the Pony Queen and become a Math Champion!',
    ambientSound: 'palace-ambient',
  },
];

export function getChapter(id: number): Chapter | undefined {
  return chapters.find(c => c.id === id);
}
