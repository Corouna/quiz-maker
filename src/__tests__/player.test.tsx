import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PlayerPage from '../features/player/page';
import * as quizHook from '../features/player/hooks/useQuiz';
import * as startAttemptHook from '../features/player/hooks/useStartAttempt';
import * as answerHook from '../features/player/hooks/useAnswerQuestion';
import * as submitHook from '../features/player/hooks/useSubmitAttempt';
import * as antiCheatHook from '../common/hooks/useAntiCheat';

// Mock hooks directly — avoids React Query async complexity in tests
vi.mock('../features/player/hooks/useQuiz');
vi.mock('../features/player/hooks/useStartAttempt');
vi.mock('../features/player/hooks/useAnswerQuestion');
vi.mock('../features/player/hooks/useSubmitAttempt');
vi.mock('../common/hooks/useAntiCheat');

const mockQuiz = {
  id: 1,
  title: 'JavaScript Basics',
  description: 'Core JS concepts',
  isPublished: true,
  questions: [
    {
      id: 1,
      type: 'mcq',
      prompt: 'Which is NOT a primitive type?',
      options: ['string', 'number', 'boolean', 'array'],
      correctAnswer: 3,
      position: 0,
    },
    {
      id: 2,
      type: 'short',
      prompt: 'What does typeof null return?',
      correctAnswer: 'object',
      position: 1,
    },
  ],
};

function renderPlayer(quizId?: string) {
  const path = quizId ? `/quiz/${quizId}` : '/quiz';
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/quiz" element={<PlayerPage />} />
        <Route path="/quiz/:id" element={<PlayerPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('PlayerPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // sensible defaults for every test — override per test when needed
    vi.mocked(quizHook.useQuiz).mockReturnValue({
      data: mockQuiz,
      isLoading: false,
      isError: false,
    } as any);

    vi.mocked(startAttemptHook.useStartAttempt).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as any);

    vi.mocked(answerHook.useAnswerQuestion).mockReturnValue({
      mutate: vi.fn(),
    } as any);

    vi.mocked(submitHook.useSubmitAttempt).mockReturnValue({
      mutate: vi.fn(),
    } as any);

    vi.mocked(antiCheatHook.useAntiCheat).mockReturnValue({
      current: { tabSwitches: 0, pastes: 0 },
    } as any);
  });

  it('shows a quiz ID input when no ID is in the URL', () => {
    renderPlayer();
    expect(screen.getByPlaceholderText(/enter quiz id/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /load quiz/i })).toBeInTheDocument();
  });

  it('shows a loading indicator while the quiz is fetching', () => {
    vi.mocked(quizHook.useQuiz).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as any);

    renderPlayer('1');
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('shows an error when the quiz fails to load', () => {
    vi.mocked(quizHook.useQuiz).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as any);

    renderPlayer('1');
    expect(screen.getByText(/error loading quiz/i)).toBeInTheDocument();
  });

  it('shows the quiz title and start button once the quiz is loaded', () => {
    renderPlayer('1');
    expect(screen.getByText('JavaScript Basics')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start quiz/i })).toBeInTheDocument();
  });

  it('shows the first question after clicking Start Quiz', async () => {
    const user = userEvent.setup();

    vi.mocked(startAttemptHook.useStartAttempt).mockReturnValue({
      mutate: vi.fn((id, options) => options?.onSuccess({ id: 'attempt-1' })),
      isPending: false,
      isError: false,
    } as any);

    renderPlayer('1');
    await user.click(screen.getByRole('button', { name: /start quiz/i }));

    await waitFor(() => {
      expect(screen.getByText('Question 1 of 2')).toBeInTheDocument();
      expect(screen.getByText(/which is not a primitive/i)).toBeInTheDocument();
    });
  });

  it('moves to the next question when Next is clicked', async () => {
    const user = userEvent.setup();

    vi.mocked(startAttemptHook.useStartAttempt).mockReturnValue({
      mutate: vi.fn((id, options) => options?.onSuccess({ id: 'attempt-1' })),
      isPending: false,
      isError: false,
    } as any);

    renderPlayer('1');
    await user.click(screen.getByRole('button', { name: /start quiz/i }));

    await waitFor(() => screen.getByRole('button', { name: /next/i }));
    await user.click(screen.getByRole('button', { name: /next/i }));

    expect(screen.getByText('Question 2 of 2')).toBeInTheDocument();
    expect(screen.getByText(/typeof null/i)).toBeInTheDocument();
  });

  it('shows Submit on the last question and hides Next', async () => {
    const user = userEvent.setup();

    vi.mocked(startAttemptHook.useStartAttempt).mockReturnValue({
      mutate: vi.fn((id, options) => options?.onSuccess({ id: 'attempt-1' })),
      isPending: false,
      isError: false,
    } as any);

    renderPlayer('1');
    await user.click(screen.getByRole('button', { name: /start quiz/i }));

    await waitFor(() => screen.getByRole('button', { name: /next/i }));
    await user.click(screen.getByRole('button', { name: /next/i }));

    expect(screen.getByRole('button', { name: /submit quiz/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument();
  });
});
