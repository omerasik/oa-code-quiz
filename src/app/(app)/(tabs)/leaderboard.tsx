import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@core/network/supabase/client';
import { Subject } from '@core/modules/database/types';
import RemoteImage from '@design/RemoteImage';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

type LeaderboardEntry = {
    user_id: string;
    first_name: string;
    last_name: string;
    nickname: string | null;
    avatar_url: string | null;
    total_score: number;
};

export default function LeaderboardScreen() {
    const [selectedSubject, setSelectedSubject] = useState<number | null>(null);

    const subjectsQuery = useQuery({
        queryKey: ['subjects'],
        queryFn: async () => {
            const { data, error } = await supabase.from('subjects').select('*').order('id');
            if (error) throw error;
            return data as Subject[];
        },
    });

    const leaderboardQuery = useQuery({
        queryKey: ['leaderboard', selectedSubject],
        queryFn: async () => {
            if (selectedSubject) {
                const { data, error } = await supabase
                    .from('user_quiz_attempts')
                    .select('user_id, score, quizzes!inner(subject_id)')
                    .eq('quizzes.subject_id', selectedSubject)
                    .eq('is_completed', true);

                if (error) throw error;

                const userScores = (data || []).reduce<Record<string, number>>((acc, attempt: any) => {
                    acc[attempt.user_id] = (acc[attempt.user_id] || 0) + (attempt.score || 0);
                    return acc;
                }, {});

                const userIds = Object.keys(userScores);
                if (userIds.length === 0) return [] as LeaderboardEntry[];

                const { data: profiles, error: profilesError } = await supabase
                    .from('profiles')
                    .select('id, first_name, last_name, nickname, avatar_url')
                    .in('id', userIds)
                    .eq('role', 'student');

                if (profilesError) throw profilesError;

                return userIds
                    .map((userId) => {
                        const profile = profiles?.find((entry: any) => entry.id === userId);
                        if (!profile) return null;

                        return {
                            user_id: userId,
                            first_name: profile.first_name || '',
                            last_name: profile.last_name || '',
                            nickname: profile.nickname || null,
                            avatar_url: profile.avatar_url || null,
                            total_score: userScores[userId],
                        };
                    })
                    .filter((entry): entry is LeaderboardEntry => !!entry)
                    .sort((a, b) => b.total_score - a.total_score)
                    .slice(0, 10);
            }

            const { data, error } = await supabase
                .from('profiles')
                .select('id, first_name, last_name, nickname, avatar_url, total_score')
                .eq('role', 'student')
                .order('total_score', { ascending: false })
                .limit(10);

            if (error) throw error;

            return (data || []).map((profile: any) => ({
                user_id: profile.id,
                first_name: profile.first_name || '',
                last_name: profile.last_name || '',
                nickname: profile.nickname || null,
                avatar_url: profile.avatar_url || null,
                total_score: profile.total_score || 0,
            })) as LeaderboardEntry[];
        },
    });

    const selectedSubjectName = useMemo(
        () => subjectsQuery.data?.find((subject) => subject.id === selectedSubject)?.name || 'Alle vakken',
        [selectedSubject, subjectsQuery.data]
    );

    if (subjectsQuery.isLoading || leaderboardQuery.isLoading) {
        return <StateView title="Leaderboard laden" message="Scores en ranking worden berekend." loading />;
    }

    if (subjectsQuery.error || leaderboardQuery.error) {
        return (
            <StateView
                title="Leaderboard niet beschikbaar"
                message="De scores konden niet opgehaald worden."
                actionLabel="Opnieuw proberen"
                onAction={() => {
                    subjectsQuery.refetch();
                    leaderboardQuery.refetch();
                }}
            />
        );
    }

    const leaders = leaderboardQuery.data || [];

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={leaders}
                keyExtractor={(item) => item.user_id}
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={leaderboardQuery.isRefetching} onRefresh={leaderboardQuery.refetch} />}
                ListHeaderComponent={
                    <View>
                        <View style={styles.hero}>
                            <Text style={styles.eyebrow}>Top performers</Text>
                            <Text style={styles.title}>Leaderboard</Text>
                            <Text style={styles.subtitle}>Actief filter: {selectedSubjectName}</Text>
                        </View>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                            <Pressable
                                style={[styles.filterButton, !selectedSubject && styles.filterButtonActive]}
                                onPress={() => setSelectedSubject(null)}
                            >
                                <Text style={[styles.filterText, !selectedSubject && styles.filterTextActive]}>Alle</Text>
                            </Pressable>
                            {subjectsQuery.data?.map((subject) => (
                                <Pressable
                                    key={subject.id}
                                    style={[styles.filterButton, selectedSubject === subject.id && styles.filterButtonActive]}
                                    onPress={() => setSelectedSubject(subject.id)}
                                >
                                    <Text style={[styles.filterText, selectedSubject === subject.id && styles.filterTextActive]}>
                                        {subject.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                }
                renderItem={({ item, index }) => {
                    const name = item.nickname || `${item.first_name} ${item.last_name}`.trim() || 'Anonieme speler';
                    const isTopThree = index < 3;
                    const rankIcon = index === 0 ? 'trophy' : index === 1 ? 'medal' : index === 2 ? 'ribbon' : 'chevron-up';

                    return (
                        <View style={[styles.card, isTopThree && styles.cardTop]}>
                            <View style={styles.rankPill}>
                                <Ionicons
                                    name={rankIcon as keyof typeof Ionicons.glyphMap}
                                    size={16}
                                    color={isTopThree ? theme.colors.warning : theme.colors.textMuted}
                                />
                                <Text style={styles.rankText}>#{index + 1}</Text>
                            </View>

                            <RemoteImage uri={item.avatar_url} label={name} size={52} fallbackIcon="person-outline" />

                            <View style={styles.personInfo}>
                                <Text style={styles.name}>{name}</Text>
                                <Text style={styles.meta}>Score gebaseerd op {selectedSubjectName.toLowerCase()}</Text>
                            </View>

                            <View style={styles.scorePill}>
                                <Text style={styles.scoreValue}>{item.total_score}</Text>
                                <Text style={styles.scoreLabel}>pts</Text>
                            </View>
                        </View>
                    );
                }}
                ListEmptyComponent={
                    <StateView
                        title="Nog geen scores"
                        message="Voor deze selectie zijn nog geen quizresultaten beschikbaar."
                        icon="bar-chart-outline"
                    />
                }
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxxl,
    },
    hero: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
        marginBottom: theme.spacing.m,
        ...theme.shadows.card,
    },
    eyebrow: {
        ...theme.typography.overline,
        marginBottom: theme.spacing.s,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        ...theme.typography.body,
    },
    filters: {
        paddingBottom: theme.spacing.m,
        gap: theme.spacing.s,
    },
    filterButton: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.pill,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    filterButtonActive: {
        backgroundColor: theme.colors.secondary,
        borderColor: theme.colors.secondary,
    },
    filterText: {
        ...theme.typography.caption,
        color: theme.colors.text,
        fontWeight: '700',
    },
    filterTextActive: {
        color: theme.colors.white,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
        marginBottom: theme.spacing.m,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.m,
        ...theme.shadows.card,
    },
    cardTop: {
        borderColor: theme.colors.warningSoft,
    },
    rankPill: {
        width: 58,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    rankText: {
        ...theme.typography.caption,
        fontWeight: '800',
        color: theme.colors.text,
    },
    personInfo: {
        flex: 1,
    },
    name: {
        ...theme.typography.bodyStrong,
        marginBottom: 2,
    },
    meta: {
        ...theme.typography.caption,
    },
    scorePill: {
        minWidth: 74,
        alignItems: 'center',
        backgroundColor: theme.colors.primarySoft,
        borderRadius: theme.borderRadius.l,
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    scoreValue: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    scoreLabel: {
        ...theme.typography.caption,
        color: theme.colors.primary,
    },
});
