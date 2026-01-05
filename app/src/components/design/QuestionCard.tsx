import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView } from 'react-native';
import { Question } from '../../core/modules/database/types';
import { theme } from '../../style/theme';
import Button from './Button';
import Input from './Input';

type QuestionCardProps = {
    question: Question;
    onAnswer: (answer: string) => void;
    timeRemaining?: number;
};

const QuestionCard = ({ question, onAnswer, timeRemaining }: QuestionCardProps) => {
    const [inputAnswer, setInputAnswer] = useState('');
    const [selectedOption, setSelectedOption] = useState<string | null>(null);

    useEffect(() => {
        setInputAnswer('');
        setSelectedOption(null);
    }, [question.id]);

    const handleSubmit = () => {
        if (question.type === 'multiple_choice' && selectedOption) {
            onAnswer(selectedOption);
        } else if (question.type === 'input' && inputAnswer.trim().length > 0) {
            onAnswer(inputAnswer.trim());
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.timerContainer}>
                {timeRemaining !== undefined && (
                    <Text style={[styles.timerText, timeRemaining < 10 && styles.timerDanger]}>
                        ⏱️ {timeRemaining}s
                    </Text>
                )}
            </View>

            <Text style={styles.questionText}>{question.question_text}</Text>

            {question.image_url && (
                <Image
                    source={{ uri: question.image_url }}
                    style={styles.image}
                    resizeMode="contain"
                />
            )}

            <View style={styles.answerContainer}>
                {question.type === 'multiple_choice' ? (
                    question.options?.map((option, index) => (
                        <Pressable
                            key={index}
                            style={({ pressed }) => [
                                styles.optionButton,
                                selectedOption === option && styles.optionSelected,
                                pressed && styles.optionPressed
                            ]}
                            onPress={() => setSelectedOption(option)}
                        >
                            <Text
                                style={[
                                    styles.optionText,
                                    selectedOption === option && styles.optionTextSelected
                                ]}
                            >
                                {option}
                            </Text>
                        </Pressable>
                    ))
                ) : (
                    <Input
                        placeholder="Typ je antwoord hier..."
                        value={inputAnswer}
                        onChangeText={setInputAnswer}
                    />
                )}
            </View>

            <Button
                title="Volgende Vraag"
                onPress={handleSubmit}
                disabled={question.type === 'multiple_choice' ? !selectedOption : !inputAnswer}
                style={styles.submitButton}
            />
        </ScrollView>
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
    timerText: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    timerDanger: {
        color: theme.colors.error,
    },
    questionText: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    image: {
        width: '100%',
        height: 200,
        marginBottom: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        backgroundColor: '#eee',
    },
    answerContainer: {
        marginBottom: theme.spacing.l,
    },
    optionButton: {
        padding: theme.spacing.m,
        backgroundColor: theme.colors.card,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.s,
    },
    optionSelected: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    optionText: {
        fontSize: 16,
        color: theme.colors.text,
    },
    optionTextSelected: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    optionPressed: {
        opacity: 0.9,
    },
    submitButton: {
        marginTop: theme.spacing.s,
    },
});

export default QuestionCard;
