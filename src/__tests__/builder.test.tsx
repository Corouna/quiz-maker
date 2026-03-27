import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import BuilderPage from '../features/builder/page';
import * as quizzesApi from '../api/quizzes';

vi.mock('../api/quizzes', () => ({
  createQuiz: vi.fn(),
  createQuestion: vi.fn(),
  patchQuestion: vi.fn(),
  getQuizById: vi.fn(),
}));

function renderBuilder() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <BuilderPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

// Helper to fill in the quiz form and submit it
async function fillAndSubmitQuizForm(user: ReturnType<typeof userEvent.setup>) {
  const inputs = screen.getAllByRole('textbox');
  await user.type(inputs[0], 'My Quiz');
  await user.type(inputs[1], 'A quiz about JavaScript');
  await user.click(screen.getByRole('button', { name: /create quiz/i }));
}

describe('BuilderPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the title and description form on first load', () => {
    renderBuilder();
    expect(screen.getByRole('button', { name: /create quiz/i })).toBeInTheDocument();
    // two textboxes: title input and description textarea
    expect(screen.getAllByRole('textbox').length).toBeGreaterThanOrEqual(2);
  });

  it('does not call the API when title is empty', async () => {
    const user = userEvent.setup();
    renderBuilder();
    await user.click(screen.getByRole('button', { name: /create quiz/i }));
    expect(quizzesApi.createQuiz).not.toHaveBeenCalled();
  });

  it('shows the quiz ID after a quiz is created', async () => {
    const user = userEvent.setup();
    vi.mocked(quizzesApi.createQuiz).mockResolvedValue({ id: '42', title: 'My Quiz' });

    renderBuilder();
    await fillAndSubmitQuizForm(user);

    await waitFor(() => {
      expect(screen.getByText(/quiz id/i)).toBeInTheDocument();
    });
    // the quiz ID value itself is shown next to the label
    expect(screen.getByText(/quiz id/i).closest('div')).toHaveTextContent('42');
  });

  it('shows the add question button once the quiz is created', async () => {
    const user = userEvent.setup();
    vi.mocked(quizzesApi.createQuiz).mockResolvedValue({ id: '42', title: 'My Quiz' });

    renderBuilder();
    await fillAndSubmitQuizForm(user);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add question/i })).toBeInTheDocument();
    });
  });

  it('shows a question form when add question is clicked', async () => {
    const user = userEvent.setup();
    vi.mocked(quizzesApi.createQuiz).mockResolvedValue({ id: '42', title: 'My Quiz' });

    renderBuilder();
    await fillAndSubmitQuizForm(user);

    await waitFor(() => screen.getByRole('button', { name: /add question/i }));
    await user.click(screen.getByRole('button', { name: /add question/i }));

    expect(screen.getByText(/question type/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save question/i })).toBeInTheDocument();
  });

  it('shows MCQ option fields when type is switched to Multiple Choice', async () => {
    const user = userEvent.setup();
    vi.mocked(quizzesApi.createQuiz).mockResolvedValue({ id: '42', title: 'My Quiz' });

    renderBuilder();
    await fillAndSubmitQuizForm(user);

    await waitFor(() => screen.getByRole('button', { name: /add question/i }));
    await user.click(screen.getByRole('button', { name: /add question/i }));

    const typeSelect = screen.getByRole('combobox');
    await user.selectOptions(typeSelect, 'mcq');

    expect(screen.getByPlaceholderText('Option 1')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Option 2')).toBeInTheDocument();
  });
});
