import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { theme } from '../../../style/theme';
import { useQuizzes } from '../../../core/modules/quiz/useQuizzes';
import Card from '../../../components/design/Card';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../core/network/supabase/client';
import { useAuth } from '../../../core/modules/auth/AuthContext';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';

export default function SubjectDetailScreen() {
    const { id, name } = useLocalSearchParams();
    const subjectId = Number(id);
    const subjectName = name as string;

    const router = useRouter();
    const { user } = useAuth();
    const { data: quizzes, isLoading, error } = useQuizzes(subjectId);

    const { data: subject } = useQuery({
        queryKey: ['subject', subjectId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .eq('id', subjectId)
                .single();
            if (error) throw error;
            return data;
        }
    });

    const { data: completedQuizzes } = useQuery({
        queryKey: ['completedQuizzes', user?.id, subjectId],
        queryFn: async () => {
            if (!user) return {};

            const { data } = await supabase
                .from('user_quiz_attempts')
                .select('quiz_id, score')
                .eq('user_id', user.id)
                .eq('is_completed', true);

            const result: Record<number, number> = {};
            data?.forEach((attempt: any) => {
                if (!result[attempt.quiz_id] || result[attempt.quiz_id] < attempt.score) {
                    result[attempt.quiz_id] = attempt.score;
                }
            });
            return result;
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
                <Text style={{ color: theme.colors.error }}>Fout bij laden quizzen.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <Stack.Screen options={{ title: subject?.name || subjectName || 'Vak', headerBackTitle: 'Terug' }} />
            <View style={styles.content}>
                <Text style={styles.title}>{subject?.name || subjectName}</Text>
                {subject?.description && <Text style={styles.description}>{subject.description}</Text>}
                <Text style={styles.subtitle}>Kies een quiz om te starten</Text>

                <FlatList
                    data={quizzes}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => {
                        const isCompleted = completedQuizzes && completedQuizzes[item.id] !== undefined;
                        const highScore = completedQuizzes?.[item.id];

                        return (
                            <Card
                                title={item.title}
                                subtitle={item.description || item.difficulty}
                                icon="help-circle-outline"
                                highScore={highScore}
                                onPress={() => {
                                    if (isCompleted) {
                                        router.push({
                                            pathname: '/(app)/quiz/review/[id]',
                                            params: { id: item.id.toString(), title: item.title }
                                        });
                                    } else {
                                        router.push({
                                            pathname: '/(app)/quiz/[id]',
                                            params: { id: item.id.toString(), title: item.title }
                                        });
                                    }
                                }}
                            />
                        );
                    }}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>Geen quizzen gevonden voor dit vak.</Text>
                    }
                    contentContainerStyle={styles.listContent}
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
    content: {
        flex: 1,
        padding: theme.spacing.l,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
        color: theme.colors.primary,
    },
    description: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.m,
    },
    subtitle: {
        ...theme.typography.body,
        marginBottom: theme.spacing.l,
        color: theme.colors.textSecondary,
    },
    emptyText: {
        ...theme.typography.body,
        textAlign: 'center',
        marginTop: theme.spacing.xl,
        color: theme.colors.textSecondary,
    },
    listContent: {
        paddingBottom: theme.spacing.l,
    },
});
