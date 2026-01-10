import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, RefreshControl, Pressable, ScrollView, LayoutAnimation, Platform, UIManager } from 'react-native';
import { theme } from '../../../style/theme';
import { supabase } from '../../../core/network/supabase/client';
import { Subject } from '../../../core/modules/database/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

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

    const { data: subjects } = useQuery({
        queryKey: ['subjects'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .order('id');
            if (error) throw error;
            return data as Subject[];
        },
    });

    const { data: leaders, isLoading, refetch } = useQuery({
        queryKey: ['leaderboard', selectedSubject],
        queryFn: async () => {
            if (selectedSubject) {
                const { data, error } = await supabase
                    .from('user_quiz_attempts')
                    .select(`
                        user_id,
                        score,
                        quizzes!inner(subject_id)
                    `)
                    .eq('quizzes.subject_id', selectedSubject)
                    .eq('is_completed', true);

                if (error) throw error;

                const userScores: Record<string, number> = {};
                data?.forEach((attempt: any) => {
                    userScores[attempt.user_id] = (userScores[attempt.user_id] || 0) + attempt.score;
                });

                const userIds = Object.keys(userScores);
                if (userIds.length === 0) return [];

                const { data: profiles } = await supabase
                    .from('profiles')
                    .select('id, first_name, last_name, nickname, avatar_url')
                    .in('id', userIds)
                    .eq('role', 'student');

                const result: LeaderboardEntry[] = userIds.map(userId => {
                    const profile = profiles?.find((p: any) => p.id === userId);
                    if (!profile) return null;
                    return {
                        user_id: userId,
                        first_name: profile.first_name || '',
                        last_name: profile.last_name || '',
                        nickname: profile.nickname || null,
                        avatar_url: profile.avatar_url || null,
                        total_score: userScores[userId],
                    };
                }).filter((item): item is LeaderboardEntry => item !== null);

                return result.sort((a, b) => b.total_score - a.total_score).slice(0, 10);
            } else {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('id, first_name, last_name, nickname, avatar_url, total_score')
                    .eq('role', 'student')
                    .order('total_score', { ascending: false })
                    .limit(10);

                if (error) throw error;
                return (data || []).map((p: any) => ({
                    user_id: p.id,
                    first_name: p.first_name || '',
                    last_name: p.last_name || '',
                    nickname: p.nickname || null,
                    avatar_url: p.avatar_url,
                    total_score: p.total_score || 0,
                }));
            }
        },
    });

    useEffect(() => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }, [leaders, selectedSubject]);

    const renderItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => {
        let iconColor: string = theme.colors.textSecondary;
        let iconName = 'ribbon-outline';

        if (index === 0) {
            iconColor = '#FFD700';
            iconName = 'trophy';
        } else if (index === 1) {
            iconColor = '#C0C0C0';
            iconName = 'trophy';
        } else if (index === 2) {
            iconColor = '#CD7F32';
            iconName = 'trophy';
        }

        return (
            <View style={styles.card}>
                <View style={styles.rankContainer}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                    {index < 3 && <Ionicons name={iconName as any} size={16} color={iconColor} />}
                </View>

                <Image
                    source={{ uri: item.avatar_url || 'https://via.placeholder.com/50' }}
                    style={styles.avatar}
                />

                <View style={styles.info}>
                    <Text style={styles.name}>{item.nickname || ((item.first_name || '') + ' ' + (item.last_name || '')).trim() || 'Anoniem'}</Text>
                </View>

                <View style={styles.scoreContainer}>
                    <Text style={styles.score}>{item.total_score}</Text>
                    <Text style={styles.pts}>pts</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Leaderboard 🏆</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
                <Pressable
                    style={[styles.filterButton, !selectedSubject && styles.filterButtonActive]}
                    onPress={() => setSelectedSubject(null)}
                >
                    <Text style={[styles.filterText, !selectedSubject && styles.filterTextActive]}>Alle</Text>
                </Pressable>
                {subjects?.map((subject) => (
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

            {isLoading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={leaders}
                    keyExtractor={(item) => item.user_id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
                    ListEmptyComponent={<Text style={styles.empty}>Nog geen scores voor dit vak.</Text>}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        ...theme.typography.h1,
        textAlign: 'center',
        marginVertical: theme.spacing.m,
        color: theme.colors.primary,
    },
    filterContainer: {
        paddingHorizontal: theme.spacing.m,
        marginBottom: theme.spacing.m,
        maxHeight: 50,
    },
    filterButton: {
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
        backgroundColor: theme.colors.card,
        marginRight: theme.spacing.s,
        borderWidth: 1,
        borderColor: theme.colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 80,
    },
    filterButtonActive: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    filterText: {
        fontSize: 14,
        color: theme.colors.text,
        textAlign: 'center',
        fontWeight: '500',
    },
    filterTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
    listContent: {
        padding: theme.spacing.l,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    rankContainer: {
        width: 30,
        alignItems: 'center',
        marginRight: theme.spacing.s,
    },
    rankText: {
        ...theme.typography.h3,
        color: theme.colors.textSecondary,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.border,
    },
    info: {
        flex: 1,
        marginLeft: theme.spacing.m,
    },
    name: {
        ...theme.typography.body,
        fontWeight: '600',
        color: theme.colors.text,
    },
    scoreContainer: {
        alignItems: 'flex-end',
    },
    score: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    pts: {
        ...theme.typography.caption,
    },
    empty: {
        textAlign: 'center',
        marginTop: theme.spacing.xl,
        color: theme.colors.textSecondary,
    },
});
