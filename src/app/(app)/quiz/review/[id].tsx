import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../../style/theme';
import { supabase } from '../../../../core/network/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../../core/modules/auth/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../../../components/design/Button';

export default function QuizReviewScreen() {
    const { id, title } = useLocalSearchParams();
    const quizId = Number(id);
    const quizTitle = title as string;
    const router = useRouter();
    const { user } = useAuth();

    const { data: reviewData, isLoading, error } = useQuery({
        queryKey: ['quiz-review', quizId, user?.id],
        queryFn: async () => {
            if (!user) return null;

            const { data: questions, error: qError } = await supabase
                .from('questions')
                .select('*')
                .eq('quiz_id', quizId)
                .order('id');

            if (qError) throw qError;

            const { data: userAnswers, error: aError } = await supabase
                .from('user_question_answers')
                .select('*')
                .eq('quiz_id', quizId)
                .eq('user_id', user.id);

            if (aError) throw aError;

            const { data: attempt, error: sError } = await supabase
                .from('user_quiz_attempts')
                .select('score, max_score')
                .eq('quiz_id', quizId)
                .eq('user_id', user.id)
                .eq('is_completed', true)
                .single();

            return {
                questions: questions || [],
                answers: userAnswers || [],
                score: attempt?.score || 0,
                maxScore: attempt?.max_score || 0
            };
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

    if (error || !reviewData) {
        return (
            <View style={styles.center}>
                <Text>Er is een fout opgetreden bij het laden van de review.</Text>
                <Button title="Terug" onPress={() => router.back()} style={{ marginTop: 20 }} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <Stack.Screen options={{ title: 'Review', headerBackTitle: '' }} />

            <View style={styles.header}>
                <Text style={styles.title}>{quizTitle}</Text>
                <Text style={styles.scoreBadge}>Score: {reviewData.score}/{reviewData.maxScore}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {reviewData.questions.map((q, index) => {
                    const userAnswer = reviewData.answers.find(a => a.question_id === q.id);
                    const isCorrect = userAnswer?.is_correct;
                    const selected = userAnswer?.selected_answer;

                    return (
                        <View key={q.id} style={styles.questionCard}>
                            <View style={styles.questionHeader}>
                                <Text style={styles.questionIndex}>Vraag {index + 1}</Text>
                                <Ionicons
                                    name={isCorrect ? "checkmark-circle" : "close-circle"}
                                    size={24}
                                    color={isCorrect ? theme.colors.success : theme.colors.error}
                                />
                            </View>

                            <Text style={styles.questionText}>{q.question_text}</Text>

                            <View style={styles.answerSection}>
                                <Text style={styles.label}>Jouw antwoord:</Text>
                                <Text style={[
                                    styles.answerText,
                                    isCorrect ? styles.textSuccess : styles.textError
                                ]}>
                                    {selected || 'Geen antwoord'}
                                </Text>

                                {!isCorrect && (
                                    <>
                                        <Text style={[styles.label, { marginTop: 10 }]}>Juiste antwoord:</Text>
                                        <Text style={[styles.answerText, styles.textSuccess]}>
                                            {q.correct_answer}
                                        </Text>
                                    </>
                                )}
                            </View>
                        </View>
                    );
                })}

                <Button
                    title="Terug"
                    onPress={() => router.back()}
                    style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.xl }}
                />
            </ScrollView>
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
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        ...theme.typography.h3,
        maxWidth: '70%',
    },
    scoreBadge: {
        ...theme.typography.h3,
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    content: {
        padding: theme.spacing.l,
    },
    questionCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    questionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
    },
    questionIndex: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
        textTransform: 'uppercase',
    },
    questionText: {
        ...theme.typography.body,
        fontWeight: '600',
        marginBottom: theme.spacing.m,
    },
    answerSection: {
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
    },
    label: {
        ...theme.typography.caption,
        marginBottom: 2,
    },
    answerText: {
        fontSize: 16,
        fontWeight: '500',
    },
    textSuccess: {
        color: theme.colors.success,
    },
    textError: {
        color: theme.colors.error,
    }
});
