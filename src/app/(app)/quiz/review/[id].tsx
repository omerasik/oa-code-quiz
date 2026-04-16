import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@core/network/supabase/client';
import { useAuth } from '@core/modules/auth/AuthContext';
import Button from '@design/Button';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

export default function QuizReviewScreen() {
    const { id, title } = useLocalSearchParams();
    const quizId = Number(id);
    const quizTitle = title as string;
    const router = useRouter();
    const { user } = useAuth();

    const reviewQuery = useQuery({
        queryKey: ['quiz-review', quizId, user?.id],
        queryFn: async () => {
            if (!user) return null;

            const [{ data: questions, error: questionsError }, { data: userAnswers, error: answersError }, { data: attempt, error: attemptError }] =
                await Promise.all([
                    supabase.from('questions').select('*').eq('quiz_id', quizId).order('id'),
                    supabase
                        .from('user_question_answers')
                        .select('*')
                        .eq('quiz_id', quizId)
                        .eq('user_id', user.id)
                        .order('created_at', { ascending: false }),
                    supabase
                        .from('user_quiz_attempts')
                        .select('score, max_score, created_at')
                        .eq('quiz_id', quizId)
                        .eq('user_id', user.id)
                        .eq('is_completed', true)
                        .order('created_at', { ascending: false })
                        .limit(1)
                        .maybeSingle(),
                ]);

            if (questionsError) throw questionsError;
            if (answersError) throw answersError;
            if (attemptError) throw attemptError;

            const latestAnswers = (userAnswers || []).reduce<Record<number, any>>((acc, answer) => {
                if (!acc[answer.question_id]) acc[answer.question_id] = answer;
                return acc;
            }, {});

            return {
                questions: questions || [],
                answersByQuestion: latestAnswers,
                score: attempt?.score || 0,
                maxScore: attempt?.max_score || 0,
            };
        },
        enabled: !!user && quizId > 0,
    });

    if (reviewQuery.isLoading) {
        return <StateView title="Review laden" message="We verzamelen je antwoorden en score." loading />;
    }

    if (reviewQuery.error || !reviewQuery.data) {
        return (
            <StateView
                title="Review niet beschikbaar"
                message="Deze quiz kon niet gereviewd worden."
                actionLabel="Terug"
                onAction={() => router.back()}
            />
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <Stack.Screen options={{ title: 'Review', headerBackTitle: '' }} />

            <FlatList
                data={reviewQuery.data.questions}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View style={styles.hero}>
                        <Text style={styles.eyebrow}>Quiz review</Text>
                        <Text style={styles.title}>{quizTitle}</Text>
                        <Text style={styles.subtitle}>
                            Score: {reviewQuery.data.score}/{reviewQuery.data.maxScore}
                        </Text>
                    </View>
                }
                renderItem={({ item, index }) => {
                    const answer = reviewQuery.data?.answersByQuestion[item.id];
                    const isCorrect = !!answer?.is_correct;
                    const selected = answer?.selected_answer || 'Geen antwoord';

                    return (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.questionIndex}>Vraag {index + 1}</Text>
                                <Ionicons
                                    name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                                    size={22}
                                    color={isCorrect ? theme.colors.success : theme.colors.error}
                                />
                            </View>

                            <Text style={styles.questionText}>{item.question_text}</Text>

                            <View style={styles.answerBox}>
                                <Text style={styles.answerLabel}>Jouw antwoord</Text>
                                <Text style={[styles.answerValue, isCorrect ? styles.answerValueSuccess : styles.answerValueError]}>
                                    {selected}
                                </Text>

                                {!isCorrect ? (
                                    <>
                                        <Text style={[styles.answerLabel, styles.answerLabelSpacing]}>Juiste antwoord</Text>
                                        <Text style={[styles.answerValue, styles.answerValueSuccess]}>{item.correct_answer}</Text>
                                    </>
                                ) : null}
                            </View>
                        </View>
                    );
                }}
                ListFooterComponent={<Button title="Terug" onPress={() => router.back()} style={styles.footerButton} />}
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
        ...theme.typography.h2,
        marginBottom: 4,
    },
    subtitle: {
        ...theme.typography.body,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
    },
    questionIndex: {
        ...theme.typography.caption,
        fontWeight: '700',
    },
    questionText: {
        ...theme.typography.bodyStrong,
        marginBottom: theme.spacing.m,
    },
    answerBox: {
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
    },
    answerLabel: {
        ...theme.typography.caption,
        fontWeight: '700',
    },
    answerLabelSpacing: {
        marginTop: theme.spacing.m,
    },
    answerValue: {
        ...theme.typography.body,
        marginTop: 4,
    },
    answerValueSuccess: {
        color: theme.colors.success,
    },
    answerValueError: {
        color: theme.colors.error,
    },
    footerButton: {
        marginTop: theme.spacing.s,
    },
});
