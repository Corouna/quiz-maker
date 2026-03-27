import { useQuery } from '@tanstack/react-query';
import { getQuizById } from '../../../api/quizzes';
import { SIMULATE_LOADING } from '../../../common/libs/config';

export function useQuiz(id?: string) {
  return useQuery({
    queryKey: ['quiz', id],
    queryFn: async () => {
      const [data] = await Promise.all([
        getQuizById(id as string),
        new Promise((r) => setTimeout(r, SIMULATE_LOADING ? 1000 : 0)),
      ]);
      return data;
    },
    enabled: !!id,
  });
};