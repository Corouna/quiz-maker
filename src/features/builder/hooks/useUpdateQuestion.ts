import { useMutation } from '@tanstack/react-query';
import { patchQuestion } from '../../../api/quizzes';

export function useUpdateQuestion() {
  return useMutation({
    mutationFn: ({ questionId, payload }: { questionId: string; payload: any }) =>
      patchQuestion(questionId, payload),
  });
}
