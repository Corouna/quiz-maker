import { useMutation } from '@tanstack/react-query';
import { startAttempt } from '../../../api/attempts';

export function useStartAttempt() {
  return useMutation({
    mutationFn: startAttempt,
  });
};