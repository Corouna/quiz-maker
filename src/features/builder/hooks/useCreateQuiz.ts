import { useMutation } from '@tanstack/react-query';
import { createQuiz } from '../../../api/quizzes';

export function useCreateQuiz() {
  return useMutation({
    mutationFn: createQuiz,
  });
}