import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../../style/theme';
import Button from '../../../components/design/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';

export default function QuizResultScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();

    const score = Number(params.score);
    const totalQuestions = Number(params.totalQuestions);
    const correctCount = Number(params.correctCount);
    const quizTitle = params.quizTitle as string;

    const soundRef = useRef<Audio.Sound | null>(null);

    const playSuccessSound = async () => {
        try {
            const { sound } = await Audio.Sound.createAsync(
                require('../../../../assets/sounds/success.mp3')
            );
            soundRef.current = sound;
            await sound.playAsync();
        } catch (e) {
        }
    };

    useEffect(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        playSuccessSound();

        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
        };
    }, []);

    const percentage = Math.round((correctCount / totalQuestions) * 100) || 0;

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.content}>
                <Ionicons name="trophy" size={80} color={theme.colors.warning} style={{ marginBottom: 20 }} />

                <Text style={styles.title}>Quiz Voltooid!</Text>
                <Text style={styles.subtitle}>{quizTitle}</Text>

                <View style={styles.scoreCard}>
                    <Text style={styles.scoreLabel}>Jouw Score</Text>
                    <Text style={styles.scoreValue}>{score}</Text>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.stat}>
                        <Text style={styles.statValue}>{correctCount}/{totalQuestions}</Text>
                        <Text style={styles.statLabel}>Juist</Text>
                    </View>
                    <View style={styles.stat}>
                        <Text style={styles.statValue}>{percentage}%</Text>
                        <Text style={styles.statLabel}>Nauwkeurigheid</Text>
                    </View>
                </View>

                <Button
                    title="Terug naar Home"
                    onPress={() => router.navigate('/(app)/(tabs)')}
                    style={styles.button}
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
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.l,
    },
    title: {
        ...theme.typography.h1,
        color: theme.colors.primary,
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        ...theme.typography.h3,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xl,
    },
    scoreCard: {
        backgroundColor: theme.colors.card,
        padding: theme.spacing.xl,
        borderRadius: theme.borderRadius.xl,
        alignItems: 'center',
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: theme.spacing.xl,
    },
    scoreLabel: {
        ...theme.typography.caption,
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    scoreValue: {
        fontSize: 48,
        fontWeight: '800',
        color: theme.colors.text,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: theme.spacing.xxl,
    },
    stat: {
        alignItems: 'center',
    },
    statValue: {
        ...theme.typography.h2,
        color: theme.colors.primary,
    },
    statLabel: {
        ...theme.typography.caption,
    },
    button: {
        width: '100%',
    },
});
