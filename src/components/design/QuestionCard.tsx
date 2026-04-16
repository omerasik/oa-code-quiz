import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Question } from '@core/modules/database/types';
import Button from '@design/Button';
import Input from '@design/Input';
import { theme } from '@style/theme';

type QuestionCardProps = {
    question: Question;
    onAnswer: (answer: string) => void;
    timeRemaining?: number;
};

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

const QuestionCard = ({ question, onAnswer, timeRemaining }: QuestionCardProps) => {
    const [inputAnswer, setInputAnswer] = useState('');
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [imageFailed, setImageFailed] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(18)).current;

    useEffect(() => {
        setInputAnswer('');
        setSelectedOption(null);
        setImageFailed(false);
        fadeAnim.setValue(0);
        slideAnim.setValue(18);

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 280,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 280,
                useNativeDriver: true,
            }),
        ]).start();
    }, [fadeAnim, question.id, slideAnim]);

    const handleSubmit = () => {
        if (question.type === 'multiple_choice' && selectedOption) {
            onAnswer(selectedOption);
        } else if (question.type === 'input' && inputAnswer.trim()) {
            onAnswer(inputAnswer.trim());
        }
    };

    const isMultipleChoice = question.type === 'multiple_choice';
    const isDangerTime = typeof timeRemaining === 'number' && timeRemaining <= 10;
    const isDisabled = isMultipleChoice ? !selectedOption : !inputAnswer.trim();

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <View style={styles.topRow}>
                    <View style={styles.typeBadge}>
                        <Ionicons name={isMultipleChoice ? 'list-outline' : 'create-outline'} size={14} color={theme.colors.primary} />
                        <Text style={styles.typeBadgeText}>{isMultipleChoice ? 'Meerkeuze' : 'Open vraag'}</Text>
                    </View>

                    {timeRemaining !== undefined ? (
                        <View style={[styles.timerBadge, isDangerTime && styles.timerBadgeDanger]}>
                            <Ionicons
                                name={isDangerTime ? 'warning-outline' : 'time-outline'}
                                size={14}
                                color={isDangerTime ? theme.colors.error : theme.colors.primary}
                            />
                            <Text style={[styles.timerText, isDangerTime && styles.timerTextDanger]}>{timeRemaining}s</Text>
                        </View>
                    ) : null}
                </View>

                <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <Text style={styles.questionText}>{question.question_text}</Text>

                    {question.image_url && !imageFailed ? (
                        <Image
                            source={{ uri: question.image_url }}
                            style={styles.image}
                            resizeMode="cover"
                            onError={() => setImageFailed(true)}
                        />
                    ) : null}

                    {question.image_url && imageFailed ? (
                        <View style={styles.imageFallback}>
                            <Ionicons name="image-outline" size={20} color={theme.colors.textMuted} />
                            <Text style={styles.imageFallbackText}>Afbeelding kon niet geladen worden.</Text>
                        </View>
                    ) : null}

                    {isMultipleChoice ? (
                        <View style={styles.answerContainer}>
                            {question.options?.map((option, index) => {
                                const selected = selectedOption === option;
                                return (
                                    <Pressable
                                        key={`${question.id}-option-${index}`}
                                        style={({ pressed }) => [
                                            styles.optionButton,
                                            selected && styles.optionButtonSelected,
                                            pressed && styles.optionButtonPressed,
                                        ]}
                                        onPress={() => setSelectedOption(option)}
                                    >
                                        <View style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                                            <Text style={[styles.optionLabelText, selected && styles.optionLabelTextSelected]}>
                                                {optionLabels[index]}
                                            </Text>
                                        </View>
                                        <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option}</Text>
                                        {selected ? <Ionicons name="checkmark-circle" size={22} color={theme.colors.white} /> : null}
                                    </Pressable>
                                );
                            })}
                        </View>
                    ) : (
                        <View style={styles.answerContainer}>
                            <Input
                                label="Jouw antwoord"
                                placeholder="Typ je antwoord hier"
                                value={inputAnswer}
                                onChangeText={setInputAnswer}
                                autoFocus
                            />
                        </View>
                    )}
                </Animated.View>

                <Button title="Bevestig antwoord" onPress={handleSubmit} disabled={isDisabled} style={styles.submitButton} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    container: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxxl,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: theme.colors.primarySoft,
        borderRadius: theme.borderRadius.pill,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    typeBadgeText: {
        ...theme.typography.caption,
        color: theme.colors.primary,
        fontWeight: '700',
    },
    timerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.pill,
        borderWidth: 1,
        borderColor: theme.colors.border,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    timerBadgeDanger: {
        backgroundColor: theme.colors.errorSoft,
        borderColor: theme.colors.errorSoft,
    },
    timerText: {
        ...theme.typography.caption,
        color: theme.colors.primary,
        fontWeight: '700',
    },
    timerTextDanger: {
        color: theme.colors.error,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
        padding: theme.spacing.l,
        ...theme.shadows.card,
    },
    questionText: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    image: {
        width: '100%',
        height: 200,
        borderRadius: theme.borderRadius.l,
        marginBottom: theme.spacing.m,
        backgroundColor: theme.colors.surfaceMuted,
    },
    imageFallback: {
        height: 80,
        borderRadius: theme.borderRadius.l,
        backgroundColor: theme.colors.surfaceMuted,
        borderWidth: 1,
        borderColor: theme.colors.border,
        marginBottom: theme.spacing.m,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    imageFallbackText: {
        ...theme.typography.caption,
    },
    answerContainer: {
        gap: theme.spacing.s,
    },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.m,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surfaceMuted,
    },
    optionButtonSelected: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    optionButtonPressed: {
        opacity: 0.95,
    },
    optionLabel: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surface,
    },
    optionLabelSelected: {
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    optionLabelText: {
        ...theme.typography.caption,
        color: theme.colors.primary,
        fontWeight: '800',
    },
    optionLabelTextSelected: {
        color: theme.colors.white,
    },
    optionText: {
        ...theme.typography.body,
        flex: 1,
        color: theme.colors.text,
    },
    optionTextSelected: {
        color: theme.colors.white,
        fontWeight: '600',
    },
    submitButton: {
        marginTop: theme.spacing.l,
    },
});

export default QuestionCard;
