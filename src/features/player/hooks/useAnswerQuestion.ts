import { useMutation } from '@tanstack/react-query';
import { answerQuestion } from '../../../api/attempts';

export function useAnswerQuestion() {
  return useMutation({
    mutationFn: ({
      attemptId,
      questionId,
      value,
    }: {
      attemptId: string;
      questionId: string;
      value: string;
    }) => answerQuestion(attemptId, questionId, value),
  });
};