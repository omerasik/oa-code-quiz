import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from 'react-native';
import { theme } from '../../../style/theme';
import { useAuth } from '../../../core/modules/auth/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubjects } from '../../../core/modules/subjects/useSubjects';
import Card from '../../../components/design/Card';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../core/network/supabase/client';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const { data: subjects, isLoading, error, refetch } = useSubjects();
    const [refreshing, setRefreshing] = React.useState(false);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    }, [refetch]);

    const { data: profile } = useQuery({
        queryKey: ['profile', user?.id],
        queryFn: async () => {
            if (!user) return null;
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            return data;
        },
        enabled: !!user,
    });

    const { data: userProgress } = useQuery({
        queryKey: ['userProgress', user?.id],
        queryFn: async () => {
            if (!user) return {};

            const { data: attempts } = await supabase
                .from('user_quiz_attempts')
                .select('quiz_id, score, quizzes(subject_id)')
                .eq('user_id', user.id)
                .eq('is_completed', true);

            const { data: quizCounts } = await supabase
                .from('quizzes')
                .select('subject_id');

            const subjectQuizCount: Record<number, number> = {};
            const subjectCompletedCount: Record<number, Set<number>> = {};

            quizCounts?.forEach((q: any) => {
                subjectQuizCount[q.subject_id] = (subjectQuizCount[q.subject_id] || 0) + 1;
            });

            attempts?.forEach((a: any) => {
                const subjectId = a.quizzes?.subject_id;
                if (subjectId) {
                    if (!subjectCompletedCount[subjectId]) {
                        subjectCompletedCount[subjectId] = new Set();
                    }
                    subjectCompletedCount[subjectId].add(a.quiz_id);
                }
            });

            const progress: Record<number, number> = {};
            const subjectScores: Record<number, number> = {};

            Object.keys(subjectQuizCount).forEach((subjectId) => {
                const id = parseInt(subjectId);
                const total = subjectQuizCount[id] || 0;
                const completed = subjectCompletedCount[id]?.size || 0;
                progress[id] = total > 0 ? Math.round((completed / total) * 100) : 0;
            });

            attempts?.forEach((a: any) => {
                const subjectId = a.quizzes?.subject_id;
                if (subjectId) {
                    subjectScores[subjectId] = (subjectScores[subjectId] || 0) + (a.score || 0);
                }
            });

            return { progress, subjectScores };
        },
        enabled: !!user,
    });

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={{ color: theme.colors.error }}>Fout bij laden vakken.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hallo, {profile?.first_name || user?.user_metadata?.first_name || 'Student'}!</Text>
                    <Text style={styles.subtitle}>Klaar om te leren?</Text>
                </View>
                <Image
                    source={{ uri: profile?.avatar_url || user?.user_metadata?.avatar_url || 'https://ui-avatars.com/api/?name=User&background=6366f1&color=fff' }}
                    style={styles.avatar}
                />
            </View>

            <View style={styles.scoreCard}>
                <Text style={styles.scoreLabel}>Jouw Totale Score</Text>
                <Text style={styles.scoreValue}>{profile?.total_score || 0} Punten</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Jouw Vakken</Text>

                <FlatList
                    data={subjects}
                    keyExtractor={(item) => item.id.toString()}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    renderItem={({ item }) => (
                        <Card
                            title={item.name}
                            subtitle={item.description || 'Geen beschrijving'}
                            imageUrl={item.image_url}
                            icon="school"
                            progress={userProgress?.progress?.[item.id] || 0}
                            highScore={userProgress?.subjectScores?.[item.id] || 0}
                            onPress={() => router.push({
                                pathname: '/(app)/subject/[id]',
                                params: { id: item.id, name: item.name }
                            })}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            </View>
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
    header: {
        padding: theme.spacing.l,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greeting: {
        ...theme.typography.h1,
        fontSize: 28,
        color: theme.colors.text,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.border,
    },
    content: {
        flex: 1,
        paddingHorizontal: theme.spacing.l,
        paddingTop: theme.spacing.s,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    listContent: {
        paddingBottom: theme.spacing.l,
    },
    scoreCard: {
        marginHorizontal: theme.spacing.l,
        marginBottom: theme.spacing.m,
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
    },
    scoreLabel: {
        ...theme.typography.caption,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 4,
    },
    scoreValue: {
        ...theme.typography.h1,
        color: '#FFFFFF',
        fontSize: 32,
    }
});
