import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, BackHandler } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../core/network/supabase/client';
import { Question } from '../core/modules/database/types';
import { theme } from '../style/theme';
import QuestionCard from '../components/design/QuestionCard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../core/modules/auth/AuthContext';

const fetchQuestions = async (quizId: number) => {
    const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('quiz_id', quizId)
        .order('id');
    if (error) throw error;
    return data as Question[];
};

export default function QuizScreen({ route, navigation }: any) {
    const { quizId, quizTitle } = route.params;
    const { user } = useAuth();

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [gameStatus, setGameStatus] = useState<'loading' | 'playing' | 'finished'>('loading');
    const [timeLeft, setTimeLeft] = useState(30);
    const [answers, setAnswers] = useState<{ questionId: number, correct: boolean }[]>([]);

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
                { text: "Terug", onPress: () => navigation.goBack() }
            ]);
        }
    }, [questions, gameStatus]);

    useEffect(() => {
        const backAction = () => {
            Alert.alert("Quiz Stoppen?", "Je voortgang gaat verloren!", [
                { text: "Verder Spelen", onPress: () => null, style: "cancel" },
                { text: "Stoppen", onPress: () => navigation.goBack() }
            ]);
            return true;
        };
        const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
        return () => backHandler.remove();
    }, [navigation]);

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

        const newAnswers = [...answers, { questionId: currentQ.id, correct: isCorrect }];
        setAnswers(newAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setTimeLeft(questions[currentQuestionIndex + 1].time_limit_seconds || 30);
        } else {
            finishQuiz(score + points, newAnswers);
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
            }
        } catch (e) {
            console.error("Error saving score", e);
        }

        navigation.replace('QuizResult', {
            score: finalScore,
            totalQuestions: questions?.length || 0,
            correctCount: finalAnswers.filter((a: any) => a.correct).length,
            quizTitle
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
});
