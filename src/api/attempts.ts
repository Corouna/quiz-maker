import { api } from './client'

export function startAttempt(quizId: string) {
  return api('/attempts', {
    method: 'POST',
    body: JSON.stringify({ quizId }),
  });
}

export function answerQuestion(
  attemptId: string,
  questionId: string,
  value: string
) {
  return api(`/attempts/${attemptId}/answer`, {
    method: 'POST',
    body: JSON.stringify({
      questionId,
      value,
    }),
  });
}

export function submitAttempt(attemptId: string) {
  return api(`/attempts/${attemptId}/submit`, {
    method: 'POST',
  });
}

export function logEvent(attemptId: string, event: string) {
  return api(`/attempts/${attemptId}/events`, {
    method: 'POST',
    body: JSON.stringify({ event }),
  });
}