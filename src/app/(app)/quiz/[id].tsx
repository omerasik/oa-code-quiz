import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, BackHandler, Modal, Pressable } from 'react-native';
import { MotiView } from 'moti';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../core/network/supabase/client';
import { Question } from '../../../core/modules/database/types';
import { theme } from '../../../style/theme';
import QuestionCard from '../../../components/design/QuestionCard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../core/modules/auth/AuthContext';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { badgeService } from '../../../core/services/badgeService';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';

const fetchQuestions = async (quizId: number) => {
    const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('quiz_id', quizId)
        .order('id');
    if (error) throw error;
    return data as Question[];
};

export default function QuizScreen() {
    const { id, title } = useLocalSearchParams();
    const quizId = Number(id);
    const quizTitle = title as string;
    const router = useRouter();
    const { user } = useAuth();

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [gameStatus, setGameStatus] = useState<'loading' | 'playing' | 'finished'>('loading');
    const [timeLeft, setTimeLeft] = useState(30);
    const [answers, setAnswers] = useState<{ questionId: number, correct: boolean }[]>([]);
    const [soundEnabled] = useState(true);
    const [vibrationEnabled] = useState(true);
    const soundRef = useRef<Audio.Sound | null>(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
    const [correctAnswer, setCorrectAnswer] = useState('');
    const [startTime] = useState<number>(Date.now());

    const playSound = async (isCorrect: boolean) => {
        if (!soundEnabled) return;

        try {
            if (soundRef.current) {
                await soundRef.current.unloadAsync();
            }

            const soundFile = isCorrect
                ? require('../../../../assets/sounds/success.mp3')
                : require('../../../../assets/sounds/error.mp3');

            const { sound } = await Audio.Sound.createAsync(soundFile);
            soundRef.current = sound;
            await sound.playAsync();
        } catch (e) {
        }
    };

    const triggerHaptic = async (isCorrect: boolean) => {
        if (!vibrationEnabled) return;

        if (isCorrect) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    useEffect(() => {
        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
        };
    }, []);

    const { data: questions, isLoading, error } = useQuery({
        queryKey: ['questions', quizId],
        queryFn: () => fetchQuestions(quizId),
    });

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (gameStatus === 'playing' && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && gameStatus === 'playing') {
            handleAnswerTimeOut();
        }
        return () => clearInterval(interval);
    }, [timeLeft, gameStatus]);

    useEffect(() => {
        if (questions && questions.length > 0 && gameStatus === 'loading') {
            setGameStatus('playing');
            setTimeLeft(questions[0].time_limit_seconds || 30);
        } else if (questions && questions.length === 0 && gameStatus === 'loading') {
            Alert.alert("Oeps", "Geen vragen gevonden voor deze quiz.", [
                { text: "Terug", onPress: () => router.back() }
            ]);
        }
    }, [questions, gameStatus]);

    useEffect(() => {
        const backAction = () => {
            Alert.alert("Quiz Stoppen?", "Je voortgang gaat verloren!", [
                { text: "Verder Spelen", onPress: () => null, style: "cancel" },
                { text: "Stoppen", onPress: () => router.back() }
            ]);
            return true;
        };
        const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
        return () => backHandler.remove();
    }, []);

    const handleAnswerTimeOut = () => {
        handleAnswer(null);
    };

    const handleAnswer = async (givenAnswer: string | null) => {
        if (!questions) return;

        const currentQ = questions[currentQuestionIndex];
        let isCorrect = false;

        if (givenAnswer) {
            if (currentQ.type === 'multiple_choice') {
                isCorrect = givenAnswer === currentQ.correct_answer;
            } else {
                isCorrect = givenAnswer.toLowerCase().trim() === currentQ.correct_answer.toLowerCase().trim();
            }
        }

        let points = 0;
        if (isCorrect) {
            const basePoints = 10;
            const speedBonus = Math.ceil(timeLeft / 2);
            points = basePoints + speedBonus;
            setScore(prev => prev + points);
        }

        playSound(isCorrect);
        triggerHaptic(isCorrect);

        if (user) {
            const timeTaken = (currentQ.time_limit_seconds || 30) - timeLeft;
            try {
                await supabase.from('user_question_answers').insert({
                    user_id: user.id,
                    question_id: currentQ.id,
                    quiz_id: quizId,
                    selected_answer: givenAnswer || 'Geen antwoord (tijd op)',
                    is_correct: isCorrect,
                    time_taken_seconds: timeTaken,
                });
            } catch (e) {
            }
        }

        const newAnswers = [...answers, { questionId: currentQ.id, correct: isCorrect }];
        setAnswers(newAnswers);

        setLastAnswerCorrect(isCorrect);
        setCorrectAnswer(currentQ.correct_answer);
        setShowFeedback(true);
    };

    const proceedToNextQuestion = () => {
        setShowFeedback(false);

        if (!questions) return;

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setTimeLeft(questions[currentQuestionIndex + 1].time_limit_seconds || 30);
        } else {
            finishQuiz(score, [...answers, { questionId: questions[currentQuestionIndex].id, correct: lastAnswerCorrect }]);
        }
    };

    const finishQuiz = async (finalScore: number, finalAnswers: any[]) => {
        setGameStatus('finished');

        try {
            if (user) {
                await supabase.from('user_quiz_attempts').insert({
                    user_id: user.id,
                    quiz_id: quizId,
                    score: finalScore,
                    max_score: questions?.length ? questions.length * 25 : 100,
                    is_completed: true
                });

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('total_score')
                    .eq('id', user.id)
                    .single();

                const currentTotal = profile?.total_score || 0;
                await supabase
                    .from('profiles')
                    .update({ total_score: currentTotal + finalScore })
                    .eq('id', user.id);

                const timeSpentSeconds = (Date.now() - startTime) / 1000;
                const newBadges = await badgeService.checkAndAwardBadges(
                    user.id,
                    quizId,
                    finalScore,
                    questions?.length ? questions.length * 25 : 100,
                    timeSpentSeconds
                );

                if (newBadges.length > 0) {
                    Alert.alert('Gefeliciteerd!', `Je hebt nieuwe badges verdiend:\n${newBadges.join('\n')}`);
                }
            }
        } catch (e) {
        }

        router.replace({
            pathname: '/(app)/quiz/result',
            params: {
                score: finalScore.toString(),
                totalQuestions: (questions?.length || 0).toString(),
                correctCount: finalAnswers.filter((a: any) => a.correct).length.toString(),
                quizTitle: quizTitle
            }
        });
    };

    if (isLoading || gameStatus === 'loading') {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (error) return <Text>Error loading questions</Text>;

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{quizTitle}</Text>
                <Text style={styles.score}>Score: {score}</Text>
            </View>

            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${((currentQuestionIndex + 1) / (questions?.length || 1)) * 100}%` }]} />
            </View>

            {questions && questions[currentQuestionIndex] && (
                <QuestionCard
                    question={questions[currentQuestionIndex]}
                    onAnswer={handleAnswer}
                    timeRemaining={timeLeft}
                />
            )}

            <Modal
                visible={showFeedback}
                transparent={true}
                animationType="none"
            >
                <View style={styles.feedbackOverlay}>
                    <MotiView
                        from={{
                            scale: 0.5,
                            opacity: 0,
                            translateX: 0
                        }}
                        animate={{
                            scale: lastAnswerCorrect ? [1, 1.1, 1] : 1,
                            opacity: 1,
                            translateX: lastAnswerCorrect ? 0 : [-10, 10, -10, 10, 0]
                        }}
                        transition={{
                            type: 'timing',
                            duration: lastAnswerCorrect ? 400 : 300,
                        }}
                        style={[
                            styles.feedbackCard,
                            lastAnswerCorrect ? styles.feedbackCorrect : styles.feedbackWrong
                        ]}
                    >
                        <MotiView
                            from={{ scale: 0 }}
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ type: 'timing', duration: 500, delay: 100 }}
                        >
                            <Text style={styles.feedbackIcon}>
                                {lastAnswerCorrect ? '✅' : '❌'}
                            </Text>
                        </MotiView>
                        <Text style={styles.feedbackTitle}>
                            {lastAnswerCorrect ? 'Correct!' : 'Helaas, fout!'}
                        </Text>
                        {!lastAnswerCorrect && (
                            <MotiView
                                from={{ opacity: 0, translateY: 10 }}
                                animate={{ opacity: 1, translateY: 0 }}
                                transition={{ type: 'timing', duration: 300, delay: 200 }}
                            >
                                <View style={styles.correctAnswerContainer}>
                                    <Text style={styles.correctAnswerLabel}>Het juiste antwoord was:</Text>
                                    <Text style={styles.correctAnswerText}>{correctAnswer}</Text>
                                </View>
                            </MotiView>
                        )}
                        <MotiView
                            from={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ type: 'timing', duration: 300, delay: 400 }}
                        >
                            <Pressable
                                style={styles.feedbackButton}
                                onPress={proceedToNextQuestion}
                            >
                                <Text style={styles.feedbackButtonText}>
                                    {currentQuestionIndex < (questions?.length || 1) - 1 ? 'Volgende Vraag' : 'Bekijk Resultaat'}
                                </Text>
                            </Pressable>
                        </MotiView>
                    </MotiView>
                </View>
            </Modal>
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
        padding: theme.spacing.m,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
    },
    headerTitle: {
        ...theme.typography.h3,
        fontSize: 18,
    },
    score: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    progressContainer: {
        height: 6,
        backgroundColor: theme.colors.border,
        width: '100%',
    },
    progressBar: {
        height: '100%',
        backgroundColor: theme.colors.secondary,
    },
    feedbackOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.l,
    },
    feedbackCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        alignItems: 'center',
        width: '100%',
        maxWidth: 320,
    },
    feedbackCorrect: {
        borderWidth: 3,
        borderColor: theme.colors.success,
    },
    feedbackWrong: {
        borderWidth: 3,
        borderColor: theme.colors.error,
    },
    feedbackIcon: {
        fontSize: 64,
        marginBottom: theme.spacing.m,
    },
    feedbackTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    correctAnswerContainer: {
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.l,
        width: '100%',
    },
    correctAnswerLabel: {
        ...theme.typography.caption,
        marginBottom: theme.spacing.xs,
        textAlign: 'center',
    },
    correctAnswerText: {
        ...theme.typography.h3,
        color: theme.colors.success,
        textAlign: 'center',
    },
    feedbackButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        width: '100%',
    },
    feedbackButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 16,
        textAlign: 'center',
    },
});
