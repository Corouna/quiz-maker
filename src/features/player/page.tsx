import { useParams, useNavigate } from 'react-router-dom';
import { useQuiz } from './hooks/useQuiz';
import { useStartAttempt } from './hooks/useStartAttempt';
import { useAnswerQuestion } from './hooks/useAnswerQuestion';
import { useSubmitAttempt } from './hooks/useSubmitAttempt';
import { useState } from 'react';
import { useAntiCheat } from '../../common/hooks/useAntiCheat';
import { parsePrompt } from '../../common/libs/parsePrompt';
import { SIMULATE_LOADING } from '../../common/libs/config';

export default function PlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quizIdInput, setQuizIdInput] = useState('');

  const { data, isLoading, isError } = useQuiz(id);

  const startAttempt = useStartAttempt();
  const answerMutation = useAnswerQuestion();
  const submitAttempt = useSubmitAttempt();

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<any>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const antiCheat = useAntiCheat(attemptId);

  if (!id) {
    return (
      <div className="bg-white border rounded-lg p-6 space-y-4 max-w-sm">
        <h1 className="text-xl font-semibold">Take a Quiz</h1>
        <div>
          <label className="text-sm text-gray-500">Quiz ID</label>
          <input
            className="w-full border rounded-md px-3 py-2 mt-1"
            placeholder="Enter quiz ID"
            value={quizIdInput}
            onChange={(e) => setQuizIdInput(e.target.value)}
          />
        </div>
        <button
          onClick={() => {
            if (quizIdInput.trim()) navigate(`/quiz/${quizIdInput.trim()}`);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md"
        >
          Load Quiz
        </button>
      </div>
    );
  }

  if (isLoading) return <div>Loading...</div>;
  if (isError || !data) return <div>Error loading quiz</div>;
  if (!data.questions?.length) return <div>This quiz has no questions.</div>;

  const handleStart = () => {
    if (!id) return;
    startAttempt.mutate(id, {
      onSuccess: (res: any) => setAttemptId(res.id),
    });
  };

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev: any) => ({ ...prev, [questionId]: value }));

    if (!attemptId) return;

    answerMutation.mutate({
      attemptId,
      questionId,
      value,
    });
  };

  const handleSubmit = () => {
    if (!attemptId) return;
    setSubmitting(true);
    submitAttempt.mutate(attemptId, {
      onSuccess: (res: any) => {
        const resultState = {
          score: res.score,
          questions: data.questions.map((q: any) => {
            const detail = res.details?.find((d: any) => d.questionId === q.id);
            let yourAnswer = answers[q.id] ?? null;
            if (q.type === 'mcq' && yourAnswer !== null && q.options) {
              yourAnswer = q.options[Number(yourAnswer)] ?? yourAnswer;
            }
            return {
              id: q.id,
              prompt: q.prompt,
              correct: detail?.correct ?? false,
              yourAnswer,
              correctAnswer: detail?.expected ?? null,
            };
          }),
          tabSwitches: antiCheat.current.tabSwitches,
          pastes: antiCheat.current.pastes,
        };
        setTimeout(() => {
          navigate(`/result/${attemptId}`, { state: resultState });
        }, SIMULATE_LOADING ? 1000 : 0);
      },
      onError: () => setSubmitting(false),
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{data.title}</h1>
      <p className="text-gray-500">{data.description}</p>

      {!attemptId && (
        <div>
          <button
            onClick={handleStart}
            disabled={startAttempt.isPending}
            className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            {startAttempt.isPending ? 'Starting...' : 'Start Quiz'}
          </button>
          {startAttempt.isError && (
            <div className="text-red-500 text-sm mt-2">Failed to start quiz. Please try again.</div>
          )}
        </div>
      )}

      {attemptId && (() => {
        const q = data.questions[currentIdx];
        const total = data.questions.length;
        const isLast = currentIdx === total - 1;

        return (
          <div className="space-y-4">
            <div className="text-sm text-gray-500">
              Question {currentIdx + 1} of {total}
            </div>

            <div className="bg-white border rounded-lg p-5 space-y-3">
              {parsePrompt(q.prompt).map((part: any, i: number) => {
                if (part.type === 'code') {
                  return (
                    <pre
                      key={i}
                      className="bg-gray-900 text-gray-100 text-sm p-3 rounded-md overflow-x-auto"
                    >
                      <code>{part.content}</code>
                    </pre>
                  );
                }
                return (
                  <p key={i} className="whitespace-pre-wrap">
                    {part.content}
                  </p>
                );
              })}

              {q.type === 'mcq' && q.options?.map((opt: string, i: number) => (
                <label key={i} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name={q.id}
                    value={String(i)}
                    checked={answers[q.id] === String(i)}
                    onChange={() => handleAnswer(q.id, String(i))}
                  />
                  <span>{opt}</span>
                </label>
              ))}

              {q.type === 'short' && (
                <input
                  className="w-full border rounded-md px-3 py-2"
                  placeholder="Your answer"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev: any) => ({ ...prev, [q.id]: e.target.value }))}
                  onBlur={(e) => {
                    if (attemptId) answerMutation.mutate({ attemptId, questionId: q.id, value: e.target.value });
                  }}
                />
              )}
            </div>

            <div className="flex gap-3">
              {currentIdx > 0 && (
                <button
                  onClick={() => setCurrentIdx(currentIdx - 1)}
                  className="border px-4 py-2 rounded-md bg-white"
                >
                  Previous
                </button>
              )}
              {!isLast && (
                <button
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Next
                </button>
              )}
              {isLast && (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              )}
            </div>
          </div>
        );
      })()}

    </div>
  );
}