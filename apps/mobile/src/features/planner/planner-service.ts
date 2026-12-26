import { unwrap, writeFailure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { PlannerFields } from '@/types/database';

export const fetchPlan = async (date: string) => unwrap(await supabase.from('planner_items').select('*').eq('plan_date', date).order('created_at'));
export const addPlan = async (fields: PlannerFields) => writeFailure(await supabase.from('planner_items').insert(fields));
export const updatePlan = async (id: string, changes: { done?: boolean; plan_date?: string }) =>
  writeFailure(await supabase.from('planner_items').update(changes).eq('id', id));
export const deletePlan = async (id: string) => writeFailure(await supabase.from('planner_items').delete().eq('id', id));
