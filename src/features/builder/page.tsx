import { useState } from 'react';
import { useCreateQuiz } from './hooks/useCreateQuiz';
import { useCreateQuestion } from './hooks/useCreateQuestion';
import { useUpdateQuestion } from './hooks/useUpdateQuestion';
import { parsePrompt } from '../../common/libs/parsePrompt';

type Question = {
  id: string;
  type: 'mcq' | 'short';
  prompt: string;
  options: string[];
  correctAnswer: string;
  savedId?: string;
};

export default function BuilderPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  // keyed by question.id instead of array index so prepending doesn't corrupt state
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const createQuiz = useCreateQuiz();
  const createQuestion = useCreateQuestion();
  const editQuestion = useUpdateQuestion();

  const handleCreateQuiz = () => {
    if (!title.trim() || !description.trim()) return;

    createQuiz.mutate(
      { title, description },
      {
        onSuccess: (data: any) => setQuizId(data.id),
      }
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const addQuestion = () => {
    const newQ: Question = {
      id: Date.now().toString(),
      type: 'short',
      prompt: '',
      options: ['', '', '', ''],
      correctAnswer: '',
    };
    setQuestions(prev => [newQ, ...prev]);
    setExpandedIds(prev => new Set(prev).add(newQ.id));
  };

  const updateQuestion = (index: number, updated: Partial<Question>) => {
    const copy = [...questions];
    copy[index] = { ...copy[index], ...updated };
    setQuestions(copy);
    // clear saved badge when user edits (but not when we're writing savedId internally)
    if (!('savedId' in updated)) {
      const qId = copy[index].id;
      setSavedIds(prev => { const next = new Set(prev); next.delete(qId); return next; });
    }
  };

  const removeQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
    setSaveErrors(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
    setExpandedIds(prev => { const next = new Set(prev); next.delete(id); return next; });
  };

  const saveQuestion = (q: Question, index: number) => {
    if (!quizId || !q.prompt.trim()) return;

    if (q.type === 'mcq') {
      const filled = q.options.filter(o => o.trim());
      if (filled.length < 2) {
        setSaveErrors(prev => ({ ...prev, [q.id]: 'Add at least 2 options.' }));
        return;
      }
    }

    setSavingId(q.id);
    setSaveErrors(prev => { const copy = { ...prev }; delete copy[q.id]; return copy; });

    const payload = {
      type: q.type,
      prompt: q.prompt,
      options: q.type === 'mcq' ? q.options.filter(o => o.trim()) : undefined,
      correctAnswer: q.correctAnswer,
      position: index,
    };

    const onSuccess = () => {
      setSavedIds(prev => new Set(prev).add(q.id));
      setSavingId(null);
      setExpandedIds(prev => { const next = new Set(prev); next.delete(q.id); return next; });
    };

    const onError = () => {
      setSaveErrors(prev => ({ ...prev, [q.id]: 'Failed to save. Please try again.' }));
      setSavingId(null);
    };

    if (q.savedId) {
      editQuestion.mutate({ questionId: q.savedId, payload }, { onSuccess, onError });
    } else {
      createQuestion.mutate(
        { quizId, payload },
        {
          onSuccess: (data: any) => {
            updateQuestion(index, { savedId: String(data.id) });
            onSuccess();
          },
          onError,
        }
      );
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Quiz Builder</h1>
      <p className="text-gray-500 mb-6">Create and manage your quiz</p>

      {!quizId && (
        <div className="bg-white border rounded-lg p-5 space-y-4">
          <div>
            <label className="text-sm text-gray-500">Title</label>
            <input
              className="w-full border rounded-md px-3 py-2 mt-1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">Description</label>
            <textarea
              className="w-full border rounded-md px-3 py-2 mt-1"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button
            onClick={handleCreateQuiz}
            disabled={createQuiz.isPending}
            className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            {createQuiz.isPending ? 'Creating...' : 'Create Quiz'}
          </button>

          {createQuiz.isError && (
            <div className="text-red-500 text-sm">Failed to create quiz. Please try again.</div>
          )}
        </div>
      )}

      {quizId && (
        <div className="space-y-4">
          <div className="bg-white border rounded-lg p-4">
            <strong>Quiz ID:</strong> {quizId}
          </div>

          <button
            onClick={addQuestion}
            className="border px-4 py-2 rounded-md bg-white"
          >
            + Add Question
          </button>

          {questions.map((q, index) => {
            const isExpanded = expandedIds.has(q.id);
            const isSaved = savedIds.has(q.id);
            const isSaving = savingId === q.id;
            const error = saveErrors[q.id];
            const typeLabel = q.type === 'mcq' ? 'Multiple Choice' : 'Short Answer';
            const promptPreview = q.prompt.trim() || '(no prompt yet)';

            return (
              <div key={q.id} className="bg-white border rounded-lg overflow-hidden">

                {/* Collapsed / header row — two sibling buttons to avoid nesting */}
                <div className="flex items-center justify-between px-5 py-3">
                  <button
                    onClick={() => toggleExpand(q.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left"
                  >
                    <span className="text-gray-400 text-sm">{isExpanded ? '▼' : '▶'}</span>
                    <span className="text-sm text-gray-500 shrink-0">{typeLabel}</span>
                    <span className="text-sm text-gray-700 truncate">{promptPreview}</span>
                    {isSaved && (
                      <span className="text-xs text-green-600 shrink-0">Saved</span>
                    )}
                  </button>

                  {!q.savedId && (
                    <button
                      onClick={() => removeQuestion(q.id)}
                      className="text-gray-400 hover:text-red-500 text-sm ml-3 shrink-0"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {isExpanded && (
                  <div className="border-t px-5 pb-5 pt-4 space-y-4">

                    <div>
                      <label htmlFor={`type-${q.id}`} className="text-sm text-gray-500">Question Type</label>
                      <select
                        id={`type-${q.id}`}
                        className="w-full border rounded-md px-3 py-2 mt-1"
                        value={q.type}
                        onChange={(e) =>
                          updateQuestion(index, {
                            type: e.target.value as 'mcq' | 'short',
                            correctAnswer: '',
                          })
                        }
                      >
                        <option value="short">Short Answer</option>
                        <option value="mcq">Multiple Choice</option>
                      </select>
                    </div>

                    <textarea
                      className="w-full border rounded-md px-3 py-2 font-mono text-sm"
                      placeholder={`Write question. Use triple backticks for code:\n\nExample:\n\`\`\`\nconst x = 10;\n\`\`\``}
                      value={q.prompt}
                      onChange={(e) => updateQuestion(index, { prompt: e.target.value })}
                    />

                    <div className="border rounded-md p-3 bg-gray-50">
                      <div className="text-xs text-gray-500 mb-2">Preview</div>
                      {parsePrompt(q.prompt).map((part, i) => {
                        if (part.type === 'code') {
                          return (
                            <pre
                              key={`${q.id}-part-${i}`}
                              className="bg-gray-900 text-gray-100 text-sm p-3 rounded-md overflow-x-auto mb-2"
                            >
                              <code>{part.content}</code>
                            </pre>
                          );
                        }
                        return (
                          <p key={`${q.id}-part-${i}`} className="text-sm mb-2 whitespace-pre-wrap">
                            {part.content}
                          </p>
                        );
                      })}
                    </div>

                    {q.type === 'mcq' &&
                      q.options.map((opt, i) => (
                        <div key={`${q.id}-opt-${i}`} className="flex items-center gap-2">
                          <input
                            className="flex-1 border rounded-md px-3 py-2"
                            placeholder={`Option ${i + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const newOptions = [...q.options];
                              newOptions[i] = e.target.value;
                              updateQuestion(index, { options: newOptions });
                            }}
                          />
                          <input
                            type="radio"
                            checked={q.correctAnswer === String(i)}
                            onChange={() => updateQuestion(index, { correctAnswer: String(i) })}
                          />
                        </div>
                      ))}

                    {q.type === 'short' && (
                      <input
                        className="w-full border rounded-md px-3 py-2"
                        placeholder="Correct answer"
                        value={q.correctAnswer}
                        onChange={(e) => updateQuestion(index, { correctAnswer: e.target.value })}
                      />
                    )}

                    <button
                      onClick={() => saveQuestion(q, index)}
                      disabled={isSaving}
                      className="border px-4 py-2 rounded-md bg-white disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Save Question'}
                    </button>

                    {error && (
                      <div className="text-red-500 text-sm">{error}</div>
                    )}

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
