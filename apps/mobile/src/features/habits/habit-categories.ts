import type { Habit, HabitCategory } from '@/types/database';

type Category = { value: HabitCategory; label: string; kind: Habit['kind'] };

export const HABIT_CATEGORIES: readonly Category[] = [
  { value: 'prayer', label: 'Shalat', kind: 'worship' },
  { value: 'quran', label: "Al-Qur'an", kind: 'worship' },
  { value: 'dhikr', label: 'Dzikir dan doa', kind: 'worship' },
  { value: 'fasting', label: 'Puasa', kind: 'worship' },
  { value: 'charity', label: 'Sedekah', kind: 'worship' },
  { value: 'worship', label: 'Ibadah lain', kind: 'worship' },
  { value: 'parents', label: 'Bakti orang tua', kind: 'good' },
  { value: 'manners', label: 'Adab', kind: 'good' },
  { value: 'learning', label: 'Belajar', kind: 'good' },
  { value: 'health', label: 'Kesehatan', kind: 'good' },
  { value: 'other', label: 'Lainnya', kind: 'good' },
];

const find = (value: HabitCategory) => HABIT_CATEGORIES.find((category) => category.value === value);
export const categoryLabel = (value: HabitCategory) => find(value)?.label ?? 'Lainnya';
/** Jenis (ibadah/kebaikan) mengikuti kategorinya. */
export const categoryKind = (value: HabitCategory): Habit['kind'] => find(value)?.kind ?? 'good';
