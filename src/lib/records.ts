import { z } from 'zod';
import { lessons, quiz } from '@/data/content';

export const expenseSchema = z.object({
  id: z.uuid().optional(),
  amount: z.number().positive().max(9999999999.99).refine(v => Math.abs(v * 100 - Math.round(v * 100)) < 0.0001, 'Use at most two decimal places'),
  category: z.enum(['Need', 'Want', 'Saving']),
  description: z.string().trim().min(1).max(200),
  date: z.iso.date(),
});
export const lessonSchema = z.object({ lessonId: z.string().refine(id => lessons.some(l => l.id === id), 'Unknown lesson') });
export const quizSchema = z.object({ id: z.uuid(), answers: z.array(z.number().int().nonnegative()).length(quiz.length).refine(a => a.every((v, i) => v < (quiz[i]?.options.length ?? 0)), 'Invalid answer') });
export function scoreAnswers(answers: number[]) { return quiz.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0); }
export type ExpenseInput = z.infer<typeof expenseSchema>;