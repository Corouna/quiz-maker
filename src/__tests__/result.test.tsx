import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ResultPage from '../features/result/page';

const mockResult = {
  score: 1,
  questions: [
    {
      id: 1,
      prompt: 'Which is NOT a primitive type?',
      correct: true,
      yourAnswer: 'array',
      correctAnswer: 'array',
    },
    {
      id: 2,
      prompt: 'What does typeof null return?',
      correct: false,
      yourAnswer: 'undefined',
      correctAnswer: 'object',
    },
  ],
  tabSwitches: 2,
  pastes: 1,
};

function renderResult(state?: object) {
  const entries = state ? [{ pathname: '/result/5', state }] : ['/result/5'];
  return render(
    <MemoryRouter initialEntries={entries}>
      <Routes>
        <Route path="/result/:id" element={<ResultPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ResultPage', () => {
  it('shows a fallback message when there is no result state', () => {
    renderResult();
    expect(screen.getByText(/result not available/i)).toBeInTheDocument();
  });

  it('shows the score', () => {
    renderResult(mockResult);
    expect(screen.getByText(/score/i)).toBeInTheDocument();
    expect(screen.getByText(/score/i)).toHaveTextContent('1');
  });

  it('shows correct and wrong labels for each question', () => {
    renderResult(mockResult);
    expect(screen.getByText('Correct')).toBeInTheDocument();
    expect(screen.getByText('Wrong')).toBeInTheDocument();
  });

  it('shows what the user answered and what the correct answer was', () => {
    renderResult(mockResult);
    // first question — both answers are 'array'
    expect(screen.getAllByText('array').length).toBeGreaterThanOrEqual(1);
    // second question — user said 'undefined', correct is 'object'
    expect(screen.getByText('undefined')).toBeInTheDocument();
    expect(screen.getByText('object')).toBeInTheDocument();
  });

  it('shows the anti-cheat activity summary with correct counts', () => {
    renderResult(mockResult);
    expect(screen.getByText(/activity summary/i)).toBeInTheDocument();
    expect(screen.getByText(/tab switches/i)).toHaveTextContent('2');
    expect(screen.getByText(/pastes/i)).toHaveTextContent('1');
  });
});
