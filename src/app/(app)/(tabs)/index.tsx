import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@core/modules/auth/AuthContext';
import { Subject } from '@core/modules/database/types';
import { supabase } from '@core/network/supabase/client';
import { useSubjects } from '@core/modules/subjects/useSubjects';
import Card from '@design/Card';
import RemoteImage from '@design/RemoteImage';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

type ProgressSummary = {
    progress: Record<number, number>;
    subjectScores: Record<number, number>;
    completedQuizCount: number;
};

export default function HomeScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [refreshing, setRefreshing] = React.useState(false);

    const subjectsQuery = useSubjects();

    const profileQuery = useQuery({
        queryKey: ['profile', user?.id],
        queryFn: async () => {
            if (!user) return null;
            const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const progressQuery = useQuery({
        queryKey: ['userProgress', user?.id],
        queryFn: async (): Promise<ProgressSummary> => {
            if (!user) {
                return { progress: {}, subjectScores: {}, completedQuizCount: 0 };
            }

            const [{ data: attempts, error: attemptsError }, { data: quizCounts, error: quizzesError }] = await Promise.all([
                supabase
                    .from('user_quiz_attempts')
                    .select('quiz_id, score, quizzes(subject_id)')
                    .eq('user_id', user.id)
                    .eq('is_completed', true),
                supabase.from('quizzes').select('id, subject_id'),
            ]);

            if (attemptsError) throw attemptsError;
            if (quizzesError) throw quizzesError;

            const subjectQuizCount: Record<number, number> = {};
            const completedBySubject: Record<number, Set<number>> = {};
            const subjectScores: Record<number, number> = {};

            quizCounts?.forEach((quiz: { subject_id: number }) => {
                subjectQuizCount[quiz.subject_id] = (subjectQuizCount[quiz.subject_id] || 0) + 1;
            });

            attempts?.forEach((attempt: any) => {
                const subjectId = attempt.quizzes?.subject_id;
                if (!subjectId) return;

                if (!completedBySubject[subjectId]) {
                    completedBySubject[subjectId] = new Set<number>();
                }

                completedBySubject[subjectId].add(attempt.quiz_id);
                subjectScores[subjectId] = (subjectScores[subjectId] || 0) + (attempt.score || 0);
            });

            const progress: Record<number, number> = {};
            Object.keys(subjectQuizCount).forEach((subjectId) => {
                const numericId = Number(subjectId);
                const total = subjectQuizCount[numericId] || 0;
                const completed = completedBySubject[numericId]?.size || 0;
                progress[numericId] = total === 0 ? 0 : Math.round((completed / total) * 100);
            });

            return {
                progress,
                subjectScores,
                completedQuizCount: attempts?.length || 0,
            };
        },
        enabled: !!user,
    });

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await Promise.all([subjectsQuery.refetch(), profileQuery.refetch(), progressQuery.refetch()]);
        setRefreshing(false);
    }, [profileQuery, progressQuery, subjectsQuery]);

    if (subjectsQuery.isLoading || profileQuery.isLoading || progressQuery.isLoading) {
        return <StateView title="Dashboard laden" message="We halen je vakken en score-overzicht op." loading />;
    }

    if (subjectsQuery.error) {
        return (
            <StateView
                title="Vakken konden niet geladen worden"
                message="Controleer je backendverbinding en probeer opnieuw."
                actionLabel="Opnieuw proberen"
                onAction={() => subjectsQuery.refetch()}
            />
        );
    }

    const profile = profileQuery.data;
    const progressData = progressQuery.data;
    const subjects = subjectsQuery.data || [];
    const displayName =
        profile?.nickname ||
        [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') ||
        user?.user_metadata?.full_name ||
        'Student';

    const completedSubjects = Object.values(progressData?.progress || {}).filter((value) => value === 100).length;

    const renderHeader = () => (
        <View>
            <View style={styles.hero}>
                <View style={styles.heroCopy}>
                    <Text style={styles.eyebrow}>Persoonlijk dashboard</Text>
                    <Text style={styles.heroTitle}>Hallo {displayName}</Text>
                    <Text style={styles.heroSubtitle}>
                        Bekijk je voortgang, open een vak en werk verder aan een strakker leertraject.
                    </Text>
                </View>
                <RemoteImage
                    uri={profile?.avatar_url || user?.user_metadata?.avatar_url}
                    label={displayName}
                    size={72}
                    fallbackIcon="person-outline"
                />
            </View>

            <View style={styles.statsRow}>
                <View style={[styles.statCard, styles.statCardPrimary]}>
                    <Text style={styles.statValueLight}>{profile?.total_score || 0}</Text>
                    <Text style={styles.statLabelLight}>Totale punten</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>{progressData?.completedQuizCount || 0}</Text>
                    <Text style={styles.statLabel}>Quizpogingen</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>{completedSubjects}</Text>
                    <Text style={styles.statLabel}>Vakken afgerond</Text>
                </View>
            </View>

            <View style={styles.sectionHeader}>
                <View>
                    <Text style={styles.sectionTitle}>Jouw vakken</Text>
                    <Text style={styles.sectionSubtitle}>Tap een onderwerp om quizzen te starten of te reviewen.</Text>
                </View>
            </View>
        </View>
    );

    const renderSubject = ({ item }: { item: Subject }) => (
        <Card
            title={item.name}
            subtitle={item.description || 'Nog geen beschrijving beschikbaar'}
            imageUrl={item.image_url}
            icon="book-outline"
            progress={progressData?.progress?.[item.id] || 0}
            highScore={progressData?.subjectScores?.[item.id] || 0}
            onPress={() =>
                router.push({
                    pathname: '/(app)/subject/[id]',
                    params: { id: item.id, name: item.name },
                })
            }
        />
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={subjects}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderSubject}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
                ListEmptyComponent={
                    <StateView
                        title="Nog geen vakken"
                        message="Voeg onderwerpen toe in Supabase zodat studenten quizzen kunnen openen."
                        icon="library-outline"
                    />
                }
                showsVerticalScrollIndicator={false}
            />
            <View style={styles.floatingAccent}>
                <Ionicons name="sparkles" size={18} color={theme.colors.primary} />
            </View>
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
        backgroundColor: theme.colors.secondary,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        marginBottom: theme.spacing.l,
        flexDirection: 'row',
        gap: theme.spacing.m,
        alignItems: 'center',
        ...theme.shadows.floating,
    },
    heroCopy: {
        flex: 1,
    },
    eyebrow: {
        ...theme.typography.overline,
        color: 'rgba(255,255,255,0.72)',
        marginBottom: theme.spacing.s,
    },
    heroTitle: {
        ...theme.typography.h1,
        color: theme.colors.white,
        marginBottom: theme.spacing.s,
    },
    heroSubtitle: {
        ...theme.typography.body,
        color: 'rgba(255,255,255,0.8)',
    },
    statsRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
        marginBottom: theme.spacing.l,
    },
    statCard: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    statCardPrimary: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    statValue: {
        ...theme.typography.h2,
        color: theme.colors.text,
    },
    statLabel: {
        ...theme.typography.caption,
        marginTop: 4,
    },
    statValueLight: {
        ...theme.typography.h2,
        color: theme.colors.white,
    },
    statLabelLight: {
        ...theme.typography.caption,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    sectionHeader: {
        marginBottom: theme.spacing.m,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: 4,
    },
    sectionSubtitle: {
        ...theme.typography.body,
    },
    floatingAccent: {
        position: 'absolute',
        right: 18,
        top: 18,
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primarySoft,
        borderWidth: 1,
        borderColor: theme.colors.surface,
    },
});
