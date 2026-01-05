import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../network/supabase/client';
import { Subject } from '../database/types';

export const useSubjects = () => {
    return useQuery({
        queryKey: ['subjects'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .order('name');

            if (error) throw error;
            return data as Subject[];
        },
    });
};
