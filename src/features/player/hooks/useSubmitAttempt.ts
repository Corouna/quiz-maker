import { useMutation } from '@tanstack/react-query';
import { submitAttempt } from '../../../api/attempts';

export function useSubmitAttempt() {
  return useMutation({
    mutationFn: submitAttempt,
  });
};