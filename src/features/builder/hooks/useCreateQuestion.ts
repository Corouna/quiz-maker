import { useMutation } from '@tanstack/react-query';
import { createQuestion } from '../../../api/quizzes';

export function useCreateQuestion() {
  return useMutation({
    mutationFn: ({
      quizId,
      payload,
    }: {
      quizId: string
      payload: any
    }) => createQuestion(quizId, payload),
  });
}