import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';
import Button from '@design/Button';
import { theme } from '@style/theme';

export default function QuizResultScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();

    const score = Number(params.score);
    const totalQuestions = Number(params.totalQuestions);
    const correctCount = Number(params.correctCount);
    const quizTitle = params.quizTitle as string;
    const percentage = Math.round((correctCount / Math.max(totalQuestions, 1)) * 100) || 0;

    const successPlayer = useAudioPlayer(require('../../../../assets/sounds/success.mp3'));

    useEffect(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        try {
            successPlayer.seekTo(0);
            successPlayer.play();
        } catch (_error) {
            // Sound is non-critical.
        }
    }, [successPlayer]);

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.hero}>
                <View style={styles.iconWrap}>
                    <Ionicons name="trophy" size={44} color={theme.colors.warning} />
                </View>
                <Text style={styles.title}>Quiz voltooid</Text>
                <Text style={styles.subtitle}>{quizTitle}</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.scoreRing}>
                    <Text style={styles.scoreRingValue}>{percentage}%</Text>
                    <Text style={styles.scoreRingLabel}>juist</Text>
                </View>

                <View style={styles.metricsRow}>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricValue}>{score}</Text>
                        <Text style={styles.metricLabel}>Score</Text>
                    </View>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricValue}>
                            {correctCount}/{totalQuestions}
                        </Text>
                        <Text style={styles.metricLabel}>Correct</Text>
                    </View>
                </View>

                <Button title="Terug naar home" onPress={() => router.replace('/(app)/(tabs)')} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.spacing.l,
        justifyContent: 'center',
    },
    hero: {
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    iconWrap: {
        width: 96,
        height: 96,
        borderRadius: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.warningSoft,
        marginBottom: theme.spacing.m,
    },
    title: {
        ...theme.typography.h1,
        textAlign: 'center',
        marginBottom: 4,
    },
    subtitle: {
        ...theme.typography.body,
        textAlign: 'center',
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.floating,
    },
    scoreRing: {
        width: 156,
        height: 156,
        borderRadius: 78,
        borderWidth: 12,
        borderColor: theme.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: theme.spacing.xl,
    },
    scoreRingValue: {
        ...theme.typography.h1,
        color: theme.colors.primary,
    },
    scoreRingLabel: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
        marginBottom: theme.spacing.xl,
    },
    metricCard: {
        flex: 1,
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        alignItems: 'center',
    },
    metricValue: {
        ...theme.typography.h3,
        color: theme.colors.secondary,
    },
    metricLabel: {
        ...theme.typography.caption,
        marginTop: 4,
    },
});
