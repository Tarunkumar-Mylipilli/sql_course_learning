import { Chapter, Lesson } from '../types';
import { CHAPTERS_1_TO_3 } from './chapters1to3';
import { CHAPTERS_4_TO_6 } from './chapters4to6';
import { CHAPTERS_7_TO_9 } from './chapters7to9';

export const CHAPTERS: Chapter[] = [
  ...CHAPTERS_1_TO_3,
  ...CHAPTERS_4_TO_6,
  ...CHAPTERS_7_TO_9,
];

export const ALL_LESSONS: Lesson[] = CHAPTERS.flatMap((ch) => ch.lessons);

export function findLessonAndStepByHash(hash: string): {
  lesson: Lesson;
  stepIndex: number;
} {
  const clean = hash.replace(/^#/, '').trim();
  const [rawLessonSlug, stepSlug] = clean.split('/');
  const lessonSlug =
    rawLessonSlug === 'null-values'
      ? 'working-with-null'
      : rawLessonSlug === 'unique-distinct'
      ? 'distinct'
      : rawLessonSlug;
  const lesson =
    ALL_LESSONS.find((l) => l.slug === lessonSlug) ?? ALL_LESSONS[0];
  let stepIndex = 0;
  if (stepSlug) {
    const idx = lesson.steps.findIndex((s) => s.slug === stepSlug);
    if (idx >= 0) stepIndex = idx;
  }
  return { lesson, stepIndex };
}
