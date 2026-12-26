import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';

/** Rangkaian yang terbit beserta langkahnya, urut, dengan tanda sudah/belum. */
export async function fetchJourneys() {
  const [journeys, steps, completions] = await Promise.all([
    supabase.from('journeys').select('*').order('title'),
    supabase.from('journey_steps').select('*').order('position'),
    supabase.from('journey_completions').select('step_id'),
  ]);
  const done = new Set(unwrap(completions).map((row) => row.step_id));
  const all = unwrap(steps).map((step) => ({ ...step, done: done.has(step.id) }));
  return unwrap(journeys).map((journey) => ({ ...journey, steps: all.filter((step) => step.journey_id === journey.id) }));
}
export type Journey = Awaited<ReturnType<typeof fetchJourneys>>[number];

export async function setStepDone(userId: string, stepId: string, done: boolean) {
  const completions = supabase.from('journey_completions');
  return writeFailure(done ? await completions.insert({ step_id: stepId }) : await completions.delete().match({ user_id: userId, step_id: stepId }));
}
