import { describe, expect, it } from 'vitest';
import { expenseSchema, lessonSchema, quizSchema, scoreAnswers } from '@/lib/records';
describe('Personal record validation', () => {
  const expense = { amount: 125.5, category: 'Need', description: 'Lunch', date: '2026-11-28' };
  it('accepts expense amount, category, description and date', () => { expect(expenseSchema.parse(expense)).toEqual(expense); });
  it('rejects nonpositive expense amounts', () => { expect(expenseSchema.safeParse({ ...expense, amount: 0 }).success).toBe(false); });
  it('rejects invalid dates', () => { expect(expenseSchema.safeParse({ ...expense, date: '2026-02-30' }).success).toBe(false); });
  it('does not accept caller-supplied ownership', () => { expect(expenseSchema.parse({ ...expense, user_id: 'other-user' })).not.toHaveProperty('user_id'); });
  it('allows only existing lessons', () => { expect(lessonSchema.safeParse({ lessonId: 'fake' }).success).toBe(false); expect(lessonSchema.parse({ lessonId: 'budget' }).lessonId).toBe('budget'); });
  it('computes quiz score from answers rather than trusting a supplied score', () => { expect(scoreAnswers([1,2,2,0,1,1,1])).toBe(7); expect(scoreAnswers([0,0,0,1,0,0,0])).toBe(0); });
  it('requires a completed quiz before saving', () => { expect(quizSchema.safeParse({ id: '00000000-0000-4000-8000-000000000001', answers: [1] }).success).toBe(false); });
});