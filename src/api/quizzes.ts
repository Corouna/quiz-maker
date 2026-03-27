import { api } from './client'

export function createQuiz(data: {
  title: string
  description: string
}) {
  return api('/quizzes', {
    method: 'POST',
    body: JSON.stringify({
      ...data,
      isPublished: true,
    }),
  });
}

export function getQuizById(id: string) {
  return api(`/quizzes/${id}`);
}

export function createQuestion(
  quizId: string,
  payload: {
    type: 'mcq' | 'short'
    prompt: string
    options?: string[]
    correctAnswer: string
    position: number
  }
) {
  return api(`/quizzes/${quizId}/questions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function patchQuestion(
  questionId: string,
  payload: {
    type?: 'mcq' | 'short'
    prompt?: string
    options?: string[]
    correctAnswer?: string
    position?: number
  }
) {
  return api(`/questions/${questionId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}