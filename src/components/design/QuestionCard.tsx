import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { Question } from '../../core/modules/database/types';
import { theme } from '../../style/theme';
import Button from './Button';
import Input from './Input';

type QuestionCardProps = {
    question: Question;
    onAnswer: (answer: string) => void;
    timeRemaining?: number;
};

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

const QuestionCard = ({ question, onAnswer, timeRemaining }: QuestionCardProps) => {
    const [inputAnswer, setInputAnswer] = useState('');
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        setInputAnswer('');
        setSelectedOption(null);

        fadeAnim.setValue(0);
        slideAnim.setValue(20);

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();
    }, [question.id]);

    const handleSubmit = () => {
        if (question.type === 'multiple_choice' && selectedOption) {
            onAnswer(selectedOption);
        } else if (question.type === 'input' && inputAnswer.trim().length > 0) {
            onAnswer(inputAnswer.trim());
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={100} // Adjust for header
        >
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.timerContainer}>
                    {timeRemaining !== undefined && (
                        <View style={[styles.timerBadge, timeRemaining < 10 && styles.timerBadgeDanger]}>
                            <Text style={styles.timerText}>{timeRemaining}s</Text>
                        </View>
                    )}
                </View>

                <Animated.View
                    key={`question-${question.id}`}
                    style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
                >
                    <Text style={styles.questionText}>{question.question_text}</Text>
                </Animated.View>

                {question.image_url && (
                    <Animated.View style={{ opacity: fadeAnim }}>
                        <Image
                            source={{ uri: question.image_url }}
                            style={styles.image}
                            resizeMode="contain"
                        />
                    </Animated.View>
                )}

                {question.type === 'multiple_choice' ? (
                    <Animated.View style={[styles.answerContainer, { opacity: fadeAnim }]}>
                        {question.options?.map((option, index) => (
                            <View key={`${question.id}-option-${index}`}>
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.optionButton,
                                        selectedOption === option && styles.optionSelected,
                                        pressed && styles.optionPressed
                                    ]}
                                    onPress={() => setSelectedOption(option)}
                                >
                                    <View style={[
                                        styles.optionLabel,
                                        selectedOption === option && styles.optionLabelSelected
                                    ]}>
                                        <Text style={[
                                            styles.optionLabelText,
                                            selectedOption === option && styles.optionLabelTextSelected
                                        ]}>
                                            {optionLabels[index]}
                                        </Text>
                                    </View>
                                    <Text
                                        style={[
                                            styles.optionText,
                                            selectedOption === option && styles.optionTextSelected
                                        ]}
                                    >
                                        {option}
                                    </Text>
                                    {selectedOption === option && (
                                        <View style={styles.checkmark}>
                                            <Text style={styles.checkmarkText}>✓</Text>
                                        </View>
                                    )}
                                </Pressable>
                            </View>
                        ))}
                    </Animated.View>
                ) : (
                    <View key={`input-${question.id}`} style={styles.answerContainer}>
                        <Input
                            placeholder="Typ je antwoord hier..."
                            value={inputAnswer}
                            onChangeText={setInputAnswer}
                            autoFocus={true}
                            editable={true}
                        />
                    </View>
                )}

                <Animated.View style={{ opacity: fadeAnim }}>
                    <Button
                        title="Volgende"
                        onPress={handleSubmit}
                        disabled={question.type === 'multiple_choice' ? !selectedOption : !inputAnswer}
                        style={styles.submitButton}
                    />
                </Animated.View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: theme.spacing.l,
    },
    timerContainer: {
        alignItems: 'flex-end',
        marginBottom: theme.spacing.m,
    },
    timerBadge: {
        backgroundColor: theme.colors.accent,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.round,
    },
    timerBadgeDanger: {
        backgroundColor: theme.colors.error,
    },
    timerText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary,
    },
    questionText: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.l,
        lineHeight: 32,
    },
    image: {
        width: '100%',
        height: 200,
        marginBottom: theme.spacing.l,
        borderRadius: theme.borderRadius.l,
        backgroundColor: theme.colors.border,
    },
    answerContainer: {
        marginBottom: theme.spacing.l,
    },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.m,
        backgroundColor: theme.colors.card,
        borderWidth: 2,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.l,
        marginBottom: theme.spacing.s,
    },
    optionSelected: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    optionLabel: {
        width: 36,
        height: 36,
        borderRadius: theme.borderRadius.s,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.m,
    },
    optionLabelSelected: {
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    optionLabelText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary,
    },
    optionLabelTextSelected: {
        color: '#ffffff',
    },
    optionText: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
    },
    optionTextSelected: {
        color: '#ffffff',
        fontWeight: '600',
    },
    optionPressed: {
        opacity: 0.9,
    },
    checkmark: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmarkText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    submitButton: {
        marginTop: theme.spacing.s,
    },
});

export default QuestionCard;
