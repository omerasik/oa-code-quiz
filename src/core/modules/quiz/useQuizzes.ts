import { useQuery } from '@tanstack/react-query';
import { supabase } from '@core/network/supabase/client';
import { Quiz } from '@core/modules/database/types';

export const useQuizzes = (subjectId: number) =>
    useQuery({
        queryKey: ['quizzes', subjectId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('quizzes')
                .select('*')
                .eq('subject_id', subjectId)
                .order('id');

            if (error) throw error;
            return data as Quiz[];
        },
        enabled: Number.isFinite(subjectId) && subjectId > 0,
    });
