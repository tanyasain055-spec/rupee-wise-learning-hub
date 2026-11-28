import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "@/components/AccountProvider";
import { getScores, saveScore } from "@/lib/records.functions";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { quiz } from "@/data/content";
import { PageHeader } from "@/components/Explain";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Knowledge Quiz — MoneyWise" },
      { name: "description", content: "Test your money knowledge with a quick quiz on budgeting, credit, SIPs and scams." },
      { property: "og:title", content: "Knowledge Quiz — MoneyWise" },
      { property: "og:description", content: "How money-smart are you? Take the 2-minute quiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuizPage,
});

function QuizPage() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [attemptId, setAttemptId] = useState('');
  const { user } = useAccount(); const client = useQueryClient();
  const fetchScores = useServerFn(getScores); const storeScore = useServerFn(saveScore);
  const history = useQuery({ queryKey: ['scores', user?.id], queryFn: () => fetchScores(), enabled: !!user });
  const saved = useMutation({ mutationFn: (id: string) => storeScore({ data: { id, answers } }), onSuccess: () => client.invalidateQueries({ queryKey: ['scores', user?.id] }) });
  const finished = idx >= quiz.length;
  const q = quiz[idx];

  const choose = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    setAnswers(a => [...a, i]);
    if (i === q.answer) setScore((s) => s + 1);
  };
  const saveAttempt = () => { const id = attemptId || crypto.randomUUID(); setAttemptId(id); saved.mutate(id); };
  const next = () => { if (idx + 1 === quiz.length && user) saveAttempt(); setPicked(null); setIdx((n) => n + 1); };
  const restart = () => { setIdx(0); setPicked(null); setScore(0); setAnswers([]); setAttemptId(''); saved.reset(); };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Quiz" title="Knowledge Quiz" subtitle="7 quick questions. No sign-up, no pressure." />
      <div className="rounded-2xl border border-border p-6 shadow-card">
        {finished || !q ? (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Your score</p>
            <p className="mt-2 font-display text-5xl font-semibold text-primary">{score}/{quiz.length}</p>
            <p className="mt-3 text-muted-foreground">
              {score === quiz.length ? "Perfect! You're MoneyWise." : score >= 4 ? "Great job — almost there!" : "Good start. Visit the Academy and try again."}
            </p>
            {user ? <div className="mt-4">{saved.isPending ? <p role="status">Saving score…</p> : saved.isSuccess ? <p role="status" className="text-sm text-primary">Score saved</p> : <><p role="alert" className="text-sm text-destructive">{saved.error?.message}</p><Button onClick={saveAttempt}>Save score</Button></>}</div> : <Button asChild variant="link" className="mt-4"><Link to="/auth">Log in to save quiz scores</Link></Button>}
            <Button disabled={saved.isPending} onClick={restart} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
              <RotateCcw className="h-4 w-4" /> Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>Question {idx + 1} of {quiz.length}</span><span>Score {score}</span>
            </div>
            <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${(idx / quiz.length) * 100}%` }} />
            </div>
            <h2 className="text-lg font-semibold">{q.q}</h2>
            <div className="mt-4 space-y-2">
              {q.options.map((o, i) => {
                const state = picked === null ? "" : i === q.answer ? "border-primary bg-secondary" : i === picked ? "border-destructive bg-destructive/10" : "opacity-60";
                return (
                  <Button variant="ghost" key={o} onClick={() => choose(i)} className={`flex h-auto w-full items-center justify-between whitespace-normal rounded-xl border border-border p-4 text-left text-sm transition hover:bg-muted ${state}`}>
                    {o}
                    {picked !== null && i === q.answer && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
                    {picked === i && i !== q.answer && <XCircle className="h-4 w-4 shrink-0 text-destructive" />}
                  </Button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">{q.why}</p>
                <Button onClick={next} className="shrink-0 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                  {idx + 1 === quiz.length ? "See result" : "Next"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      {user && <section className="mt-8"><h2 className="font-display text-xl font-semibold">Recent scores</h2>
        {history.isPending && <p role="status" className="mt-3 text-sm">Loading scores…</p>}
        {history.isError && <p role="alert" className="mt-3 text-sm text-destructive">{history.error.message} <Button variant="outline" onClick={() => void history.refetch()}>Retry</Button></p>}
        {history.data?.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No completed quizzes yet.</p>}
        <ul className="mt-3 divide-y divide-border">{history.data?.map(r => <li key={r.id} className="flex justify-between py-3 text-sm"><span>{r.score}/{r.total}</span><span className="text-muted-foreground">{new Date(r.completed_at).toLocaleDateString('en-IN')}</span></li>)}</ul>
      </section>}
    </div>
  );
}
