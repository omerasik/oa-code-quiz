import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView } from 'react-native';
import { MotiView } from 'moti';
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
                    <MotiView
                        animate={{
                            scale: timeRemaining < 10 ? [1, 1.1, 1] : 1,
                        }}
                        transition={{
                            type: 'timing',
                            duration: 500,
                            loop: timeRemaining < 10,
                        }}
                    >
                        <Text style={[styles.timerText, timeRemaining < 10 && styles.timerDanger]}>
                            ⏱️ {timeRemaining}s
                        </Text>
                    </MotiView>
                )}
            </View>

            <MotiView
                key={`question-${question.id}`}
                from={{ opacity: 0, translateY: 30 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 400 }}
            >
                <Text style={styles.questionText}>{question.question_text}</Text>
            </MotiView>

            {question.image_url && (
                <MotiView
                    key={`image-${question.id}`}
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'timing', duration: 300, delay: 200 }}
                >
                    <Image
                        source={{ uri: question.image_url }}
                        style={styles.image}
                        resizeMode="contain"
                    />
                </MotiView>
            )}

            <View style={styles.answerContainer}>
                {question.type === 'multiple_choice' ? (
                    question.options?.map((option, index) => (
                        <MotiView
                            key={`${question.id}-option-${index}`}
                            from={{ opacity: 0, translateX: -30 }}
                            animate={{ opacity: 1, translateX: 0 }}
                            transition={{
                                type: 'timing',
                                duration: 300,
                                delay: 300 + index * 100,
                            }}
                        >
                            <Pressable
                                style={({ pressed }) => [
                                    styles.optionButton,
                                    selectedOption === option && styles.optionSelected,
                                    pressed && styles.optionPressed
                                ]}
                                onPress={() => setSelectedOption(option)}
                            >
                                <MotiView
                                    animate={{
                                        scale: selectedOption === option ? [1, 1.02, 1] : 1,
                                    }}
                                    transition={{ type: 'timing', duration: 200 }}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            selectedOption === option && styles.optionTextSelected
                                        ]}
                                    >
                                        {option}
                                    </Text>
                                </MotiView>
                            </Pressable>
                        </MotiView>
                    ))
                ) : (
                    <MotiView
                        key={`input-${question.id}`}
                        from={{ opacity: 0, translateY: 20 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ type: 'timing', duration: 300, delay: 300 }}
                    >
                        <Input
                            placeholder="Typ je antwoord hier..."
                            value={inputAnswer}
                            onChangeText={setInputAnswer}
                        />
                    </MotiView>
                )}
            </View>

            <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: 300, delay: 600 }}
            >
                <Button
                    title="Volgende Vraag"
                    onPress={handleSubmit}
                    disabled={question.type === 'multiple_choice' ? !selectedOption : !inputAnswer}
                    style={styles.submitButton}
                />
            </MotiView>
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
