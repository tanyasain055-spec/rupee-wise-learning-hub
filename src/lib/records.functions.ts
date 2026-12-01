import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { expenseSchema, lessonSchema, quizSchema, scoreAnswers } from './records';

export const listExpenses = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().nonnegative() }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('expenses').select('*', { count: 'exact' }).eq('user_id', context.userId).order('date', { ascending: false }).order('id').range(data.page * 50, data.page * 50 + 49);
    if (result.error) throw new Error('Could not load expenses. Please try again.');
    return { rows: result.data, count: result.count ?? 0 };
  });
export const saveExpense = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(expenseSchema)
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const query = id ? context.supabase.from('expenses').update(values).eq('id', id).eq('user_id', context.userId) : context.supabase.from('expenses').insert({ ...values, user_id: context.userId });
    const result = await query.select('id').single();
    if (result.error) throw new Error('Could not save this expense. Please try again.');
    return result.data;
  });
export const removeExpense = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('expenses').delete().eq('id', data.id).eq('user_id', context.userId).select('id').single();
    if (result.error) throw new Error('Could not delete this expense. Please try again.');
    return { ok: true };
  });
export const getLessons = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.from('lesson_completions').select('lesson_id').eq('user_id', context.userId);
  if (result.error) throw new Error('Could not load lesson progress. Please try again.');
  return result.data.map(r => r.lesson_id);
});
export const completeLesson = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(lessonSchema).handler(async ({ data, context }) => {
  const result = await context.supabase.from('lesson_completions').upsert({ user_id: context.userId, lesson_id: data.lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true });
  if (result.error) throw new Error('Could not save lesson progress. Please try again.');
  return { ok: true };
});
export const getScores = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.from('quiz_scores').select('id,score,total,completed_at').eq('user_id', context.userId).order('completed_at', { ascending: false }).limit(20);
  if (result.error) throw new Error('Could not load quiz history. Please try again.');
  return result.data;
});
export const saveScore = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(quizSchema).handler(async ({ data, context }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('quiz_scores').upsert({ id: data.id, user_id: context.userId, answers: data.answers, score: scoreAnswers(data.answers), total: data.answers.length }, { onConflict: 'id', ignoreDuplicates: true });
  if (result.error) throw new Error('Could not save your score. Please try again.');
  return { ok: true };
});
export const getProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.from('profiles').select('display_name').eq('id', context.userId).single();
  if (result.error) throw new Error('Could not load your profile. Please try again.');
  return result.data;
});
export const updateProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ display_name: z.string().trim().min(1).max(80) })).handler(async ({ data, context }) => {
  const result = await context.supabase.from('profiles').update(data).eq('id', context.userId).select('display_name').single();
  if (result.error) throw new Error('Could not save your profile. Please try again.');
  return result.data;
});