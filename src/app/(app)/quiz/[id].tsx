import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';
import { supabase } from '@core/network/supabase/client';
import { Question } from '@core/modules/database/types';
import { useAuth } from '@core/modules/auth/AuthContext';
import { badgeService } from '@core/services/badgeService';
import QuestionCard from '@design/QuestionCard';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

type AnswerLog = {
    questionId: number;
    correct: boolean;
};

type FeedbackState = {
    visible: boolean;
    correct: boolean;
    correctAnswer: string;
    scoreAfterAnswer: number;
    answersAfterAnswer: AnswerLog[];
};

const fetchQuestions = async (quizId: number) => {
    const { data, error } = await supabase.from('questions').select('*').eq('quiz_id', quizId).order('id');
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
    const [answers, setAnswers] = useState<AnswerLog[]>([]);
    const [feedbackState, setFeedbackState] = useState<FeedbackState>({
        visible: false,
        correct: false,
        correctAnswer: '',
        scoreAfterAnswer: 0,
        answersAfterAnswer: [],
    });
    const [startTime] = useState(Date.now());

    const successPlayer = useAudioPlayer(require('../../../../assets/sounds/success.mp3'));
    const errorPlayer = useAudioPlayer(require('../../../../assets/sounds/error.mp3'));

    const questionsQuery = useQuery({
        queryKey: ['questions', quizId],
        queryFn: () => fetchQuestions(quizId),
        enabled: quizId > 0,
    });

    useEffect(() => {
        if (questionsQuery.data && questionsQuery.data.length > 0 && gameStatus === 'loading') {
            setGameStatus('playing');
            setTimeLeft(questionsQuery.data[0].time_limit_seconds || 30);
        }

        if (questionsQuery.data && questionsQuery.data.length === 0 && gameStatus === 'loading') {
            Alert.alert('Geen vragen gevonden', 'Deze quiz bevat nog geen vragen.', [{ text: 'Terug', onPress: () => router.back() }]);
        }
    }, [gameStatus, questionsQuery.data, router]);

    useEffect(() => {
        if (gameStatus !== 'playing') return;
        if (timeLeft <= 0) {
            void handleAnswer(null);
            return;
        }

        const interval = setInterval(() => setTimeLeft((previous) => previous - 1), 1000);
        return () => clearInterval(interval);
    }, [gameStatus, timeLeft]);

    useEffect(() => {
        const backAction = () => {
            Alert.alert('Quiz verlaten?', 'Je huidige voortgang gaat verloren als je nu teruggaat.', [
                { text: 'Blijven', style: 'cancel' },
                { text: 'Verlaten', style: 'destructive', onPress: () => router.back() },
            ]);
            return true;
        };

        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [router]);

    const playFeedback = async (correct: boolean) => {
        try {
            const player = correct ? successPlayer : errorPlayer;
            player.seekTo(0);
            player.play();
        } catch (_error) {
            // Non-blocking feedback.
        }

        await Haptics.notificationAsync(
            correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error
        );
    };

    const handleAnswer = async (givenAnswer: string | null) => {
        const questions = questionsQuery.data;
        if (!questions) return;

        const currentQuestion = questions[currentQuestionIndex];
        const normalizedGivenAnswer = givenAnswer?.trim();
        const isCorrect = normalizedGivenAnswer
            ? currentQuestion.type === 'multiple_choice'
                ? normalizedGivenAnswer === currentQuestion.correct_answer
                : normalizedGivenAnswer.toLowerCase() === currentQuestion.correct_answer.toLowerCase().trim()
            : false;

        const earnedPoints = isCorrect ? 10 : 0;
        const nextScore = score + earnedPoints;
        const nextAnswers = [...answers, { questionId: currentQuestion.id, correct: isCorrect }];

        setScore(nextScore);
        setAnswers(nextAnswers);
        await playFeedback(isCorrect);

        if (user) {
            const timeTaken = Math.max((currentQuestion.time_limit_seconds || 30) - timeLeft, 0);
            await supabase.from('user_question_answers').insert({
                user_id: user.id,
                question_id: currentQuestion.id,
                quiz_id: quizId,
                selected_answer: normalizedGivenAnswer || 'Geen antwoord',
                is_correct: isCorrect,
                time_taken_seconds: timeTaken,
            });
        }

        setFeedbackState({
            visible: true,
            correct: isCorrect,
            correctAnswer: currentQuestion.correct_answer,
            scoreAfterAnswer: nextScore,
            answersAfterAnswer: nextAnswers,
        });
    };

    const finishQuiz = async (finalScore: number, finalAnswers: AnswerLog[]) => {
        setGameStatus('finished');

        try {
            if (user) {
                await supabase.from('user_quiz_attempts').insert({
                    user_id: user.id,
                    quiz_id: quizId,
                    score: finalScore,
                    max_score: questionsQuery.data?.length ? questionsQuery.data.length * 10 : 100,
                    is_completed: true,
                });

                const timeSpentSeconds = (Date.now() - startTime) / 1000;
                const newBadges = await badgeService.checkAndAwardBadges(
                    user.id,
                    quizId,
                    finalScore,
                    questionsQuery.data?.length ? questionsQuery.data.length * 10 : 100,
                    timeSpentSeconds
                );

                if (newBadges.length) {
                    Alert.alert('Nieuwe badges verdiend', newBadges.join('\n'));
                }
            }
        } catch (_error) {
            // Navigatie gaat verder, ook als opslaan faalt.
        }

        router.replace({
            pathname: '/(app)/quiz/result',
            params: {
                score: finalScore.toString(),
                totalQuestions: (questionsQuery.data?.length || 0).toString(),
                correctCount: finalAnswers.filter((answer) => answer.correct).length.toString(),
                quizTitle,
            },
        });
    };

    const proceedToNextQuestion = async () => {
        const questions = questionsQuery.data;
        if (!questions) return;

        const { scoreAfterAnswer, answersAfterAnswer } = feedbackState;
        setFeedbackState((current) => ({ ...current, visible: false }));

        if (currentQuestionIndex < questions.length - 1) {
            const nextIndex = currentQuestionIndex + 1;
            setCurrentQuestionIndex(nextIndex);
            setTimeLeft(questions[nextIndex].time_limit_seconds || 30);
            return;
        }

        await finishQuiz(scoreAfterAnswer, answersAfterAnswer);
    };

    if (questionsQuery.isLoading || gameStatus === 'loading') {
        return <StateView title="Quiz laden" message="Vragen worden klaargezet." loading />;
    }

    if (questionsQuery.error || !questionsQuery.data?.length) {
        return (
            <StateView
                title="Quiz niet beschikbaar"
                message="De quizvragen konden niet geladen worden."
                actionLabel="Terug"
                onAction={() => router.back()}
            />
        );
    }

    const currentQuestion = questionsQuery.data[currentQuestionIndex];
    const progressPercent = ((currentQuestionIndex + 1) / questionsQuery.data.length) * 100;

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.header}>
                <View style={styles.headerCopy}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {quizTitle}
                    </Text>
                    <Text style={styles.headerSubtitle}>
                        Vraag {currentQuestionIndex + 1} van {questionsQuery.data.length}
                    </Text>
                </View>
                <View style={styles.scoreBadge}>
                    <Text style={styles.scoreValue}>{score}</Text>
                    <Text style={styles.scoreLabel}>score</Text>
                </View>
            </View>

            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
            </View>

            <QuestionCard question={currentQuestion} onAnswer={handleAnswer} timeRemaining={timeLeft} />

            <Modal visible={feedbackState.visible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.feedbackCard, feedbackState.correct ? styles.feedbackCardSuccess : styles.feedbackCardError]}>
                        <View style={[styles.feedbackIconWrap, feedbackState.correct ? styles.feedbackIconWrapSuccess : styles.feedbackIconWrapError]}>
                            <Ionicons
                                name={feedbackState.correct ? 'checkmark-circle' : 'close-circle'}
                                size={48}
                                color={feedbackState.correct ? theme.colors.success : theme.colors.error}
                            />
                        </View>
                        <Text style={styles.feedbackTitle}>{feedbackState.correct ? 'Correct antwoord' : 'Niet helemaal juist'}</Text>
                        <Text style={styles.feedbackText}>
                            {feedbackState.correct
                                ? 'Mooi, deze vraag heb je correct afgewerkt.'
                                : `Juiste antwoord: ${feedbackState.correctAnswer}`}
                        </Text>
                        <Pressable style={styles.feedbackButton} onPress={proceedToNextQuestion}>
                            <Text style={styles.feedbackButtonText}>
                                {currentQuestionIndex < questionsQuery.data.length - 1 ? 'Volgende vraag' : 'Resultaat bekijken'}
                            </Text>
                        </Pressable>
                    </View>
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
    header: {
        paddingHorizontal: theme.spacing.l,
        paddingTop: theme.spacing.m,
        paddingBottom: theme.spacing.m,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.m,
    },
    headerCopy: {
        flex: 1,
    },
    headerTitle: {
        ...theme.typography.h2,
    },
    headerSubtitle: {
        ...theme.typography.caption,
        marginTop: 4,
    },
    scoreBadge: {
        minWidth: 82,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: theme.borderRadius.l,
        backgroundColor: theme.colors.secondary,
        alignItems: 'center',
    },
    scoreValue: {
        ...theme.typography.h3,
        color: theme.colors.white,
    },
    scoreLabel: {
        ...theme.typography.caption,
        color: 'rgba(255,255,255,0.8)',
    },
    progressTrack: {
        height: 8,
        marginHorizontal: theme.spacing.l,
        borderRadius: theme.borderRadius.pill,
        backgroundColor: theme.colors.surfaceStrong,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: theme.colors.primary,
        borderRadius: theme.borderRadius.pill,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: theme.colors.overlay,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.l,
    },
    feedbackCard: {
        width: '100%',
        maxWidth: 360,
        borderRadius: theme.borderRadius.xl,
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.xl,
        borderWidth: 1,
        ...theme.shadows.floating,
    },
    feedbackCardSuccess: {
        borderColor: theme.colors.successSoft,
    },
    feedbackCardError: {
        borderColor: theme.colors.errorSoft,
    },
    feedbackIconWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: theme.spacing.m,
    },
    feedbackIconWrapSuccess: {
        backgroundColor: theme.colors.successSoft,
    },
    feedbackIconWrapError: {
        backgroundColor: theme.colors.errorSoft,
    },
    feedbackTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.s,
    },
    feedbackText: {
        ...theme.typography.body,
        marginBottom: theme.spacing.l,
    },
    feedbackButton: {
        minHeight: 52,
        borderRadius: theme.borderRadius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.secondary,
    },
    feedbackButtonText: {
        ...theme.typography.button,
    },
});
