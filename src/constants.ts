import type { Bucket } from './types';

export const BUCKETS: Bucket[] = [
  {
    id: 'school',
    name: 'school',
    emoji: '📖',
    color: 'var(--sage)',
    colorLight: 'var(--sage-light)',
    defaultTasks: ['stats 112 hw', 'cs 171 assignment', 'stats 120c readings', 'cs 122a lab'],
  },
  {
    id: 'career',
    name: 'career & masters',
    emoji: '✦',
    color: 'var(--lavender)',
    colorLight: 'var(--lavender-light)',
    defaultTasks: ['prep for optro interview', 'apply to 2 ml/data roles', 'update portfolio', 'follow up w prof re: research'],
  },
  {
    id: 'learning',
    name: 'learning',
    emoji: '◎',
    color: 'var(--sky)',
    colorLight: 'var(--sky-light)',
    defaultTasks: ['1 leetcode in python', 'read 1 ml paper', '30 min on new concept'],
  },
  {
    id: 'wicys',
    name: 'wicys',
    emoji: '⬡',
    color: 'var(--blush)',
    colorLight: 'var(--blush-light)',
    defaultTasks: ['plan next event', 'check in w board', 'membership outreach'],
  },
  {
    id: 'selfcare',
    name: 'self care',
    emoji: '○',
    color: 'var(--sand)',
    colorLight: 'var(--sand-light)',
    defaultTasks: ['sleep before 1am', 'eat a real meal', 'move body 20min', 'one thing just for fun'],
  },
  {
    id: 'social',
    name: 'social',
    emoji: '◇',
    color: 'var(--coral)',
    colorLight: 'var(--coral-light)',
    defaultTasks: ['text someone first', 'say yes to one thing', 'do something outside'],
  },
];

export const HABITS = [
  { id: 'sleep', label: 'slept before 1am' },
  { id: 'eat', label: 'ate a real meal' },
  { id: 'outside', label: 'went outside' },
  { id: 'kind', label: 'one kind thing for me' },
];

export const MOOD_LABELS: Record<number, string> = {
  1: 'rough',
  2: 'meh',
  3: 'okay',
  4: 'good',
  5: 'great',
};

export const REENTRY_MSGS = [
  'pick one thing. just one.',
  "falling off doesn't erase what you built.",
  'you don\'t have to do it all. just start.',
  'you\'ve done harder things this year already.',
  'one task. that\'s it. then see how you feel.',
  'progress over perfection, always.',
];
