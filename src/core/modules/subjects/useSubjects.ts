import { useQuery } from '@tanstack/react-query';
import { supabase } from '@core/network/supabase/client';
import { Subject } from '@core/modules/database/types';

export const useSubjects = () =>
    useQuery({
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
