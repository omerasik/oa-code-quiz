import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@core/network/supabase/client';
import { useAuth } from '@core/modules/auth/AuthContext';
import { useQuizzes } from '@core/modules/quiz/useQuizzes';
import Card from '@design/Card';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

export default function SubjectDetailScreen() {
    const { id, name } = useLocalSearchParams();
    const subjectId = Number(id);
    const subjectName = name as string | undefined;
    const router = useRouter();
    const { user } = useAuth();

    const subjectQuery = useQuery({
        queryKey: ['subject', subjectId],
        queryFn: async () => {
            const { data, error } = await supabase.from('subjects').select('*').eq('id', subjectId).maybeSingle();
            if (error) throw error;
            return data;
        },
        enabled: subjectId > 0,
    });

    const quizzesQuery = useQuizzes(subjectId);

    const attemptsQuery = useQuery({
        queryKey: ['completedQuizzes', user?.id, subjectId],
        queryFn: async () => {
            if (!user) return {} as Record<number, number>;

            const { data, error } = await supabase
                .from('user_quiz_attempts')
                .select('quiz_id, score, quizzes!inner(subject_id)')
                .eq('user_id', user.id)
                .eq('is_completed', true)
                .eq('quizzes.subject_id', subjectId);

            if (error) throw error;

            return (data || []).reduce<Record<number, number>>((acc, attempt: any) => {
                acc[attempt.quiz_id] = Math.max(acc[attempt.quiz_id] || 0, attempt.score || 0);
                return acc;
            }, {});
        },
        enabled: !!user && subjectId > 0,
    });

    if (quizzesQuery.isLoading || subjectQuery.isLoading || attemptsQuery.isLoading) {
        return <StateView title="Vak laden" message="Quizzen en resultaten worden opgehaald." loading />;
    }

    if (quizzesQuery.error || subjectQuery.error || attemptsQuery.error) {
        return (
            <StateView
                title="Vak kon niet geladen worden"
                message="Er trad een fout op tijdens het ophalen van de quizinformatie."
                actionLabel="Opnieuw proberen"
                onAction={() => {
                    subjectQuery.refetch();
                    quizzesQuery.refetch();
                    attemptsQuery.refetch();
                }}
            />
        );
    }

    const subject = subjectQuery.data;
    const quizzes = quizzesQuery.data || [];
    const completedQuizzes = attemptsQuery.data || {};

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <Stack.Screen options={{ title: subject?.name || subjectName || 'Vak', headerBackTitle: 'Terug' }} />
            <FlatList
                data={quizzes}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.hero}>
                        <Text style={styles.eyebrow}>Onderwerp</Text>
                        <Text style={styles.title}>{subject?.name || subjectName}</Text>
                        <Text style={styles.description}>
                            {subject?.description || 'Kies een quiz en verbeter je score stap voor stap.'}
                        </Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const highScore = completedQuizzes[item.id];
                    const isCompleted = highScore !== undefined;

                    return (
                        <Card
                            title={item.title}
                            subtitle={item.description || `Niveau: ${item.difficulty}`}
                            icon="help-buoy-outline"
                            highScore={highScore}
                            progress={isCompleted ? 100 : 0}
                            onPress={() =>
                                router.push({
                                    pathname: isCompleted ? '/(app)/quiz/review/[id]' : '/(app)/quiz/[id]',
                                    params: { id: item.id.toString(), title: item.title },
                                })
                            }
                        />
                    );
                }}
                ListEmptyComponent={
                    <StateView
                        title="Nog geen quizzen"
                        message="Dit vak heeft nog geen gekoppelde quizzen."
                        icon="document-text-outline"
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
        marginBottom: theme.spacing.l,
        ...theme.shadows.card,
    },
    eyebrow: {
        ...theme.typography.overline,
        marginBottom: theme.spacing.s,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
    },
    description: {
        ...theme.typography.body,
    },
});
