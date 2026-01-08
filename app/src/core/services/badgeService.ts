import { supabase } from '../network/supabase/client';

export const badgeService = {
    checkAndAwardBadges: async (userId: string, quizId: number, score: number, maxScore: number, timeSpentSeconds: number) => {
        try {
            const awardedBadges: string[] = [];

            const { count } = await supabase
                .from('user_quiz_attempts')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', userId);

            if (count === 1) {
                await badgeService.awardBadge(userId, 'Eerste Stap', awardedBadges);
            }

            if (score === maxScore && maxScore > 0) {
                await badgeService.awardBadge(userId, 'Volle 100%', awardedBadges);
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('total_score')
                .eq('id', userId)
                .single();

            if (profile && (profile.total_score || 0) >= 500) {
                await badgeService.awardBadge(userId, 'Quiz Master', awardedBadges);
            }

            if (timeSpentSeconds < 30) {
                await badgeService.awardBadge(userId, 'Snelheidsduivel', awardedBadges);
            }

            return awardedBadges;

        } catch (e) {
            console.error('Badge check failed', e);
            return [];
        }
    },

    awardBadge: async (userId: string, badgeName: string, awardedList: string[]) => {
        const { data: badge } = await supabase
            .from('badges')
            .select('id')
            .eq('name', badgeName)
            .single();

        if (!badge) return;

        const { count } = await supabase
            .from('user_badges')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('badge_id', badge.id);

        if (count === 0) {
            const { error } = await supabase
                .from('user_badges')
                .insert({ user_id: userId, badge_id: badge.id });

            if (!error) {
                awardedList.push(badgeName);
            }
        }
    }
};
