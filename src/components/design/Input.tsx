import React, { useRef, useState } from 'react';
import { TextInput, View, Text, StyleSheet, TextInputProps, Animated } from 'react-native';
import { theme } from '../../style/theme';

type InputProps = TextInputProps & {
    label?: string;
    error?: string;
};

const Input = ({ label, error, style, ...props }: InputProps) => {
    const [isFocused, setIsFocused] = useState(false);
    const borderAnim = useRef(new Animated.Value(0)).current;

    const handleFocus = () => {
        setIsFocused(true);
        Animated.timing(borderAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false,
        }).start();
    };

    const handleBlur = () => {
        setIsFocused(false);
        Animated.timing(borderAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    };



    return (
        <View style={styles.container}>
            {label && <Text style={[styles.label, isFocused && styles.labelFocused]}>{label}</Text>}
            <View
                style={[
                    styles.inputWrapper,
                    {
                        borderColor: error
                            ? theme.colors.error
                            : isFocused
                                ? theme.colors.primary
                                : theme.colors.border
                    }
                ]}
            >
                <TextInput
                    style={[
                        styles.input,
                        style
                    ]}
                    placeholderTextColor={theme.colors.textSecondary}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    {...props}
                />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.m,
    },
    label: {
        ...theme.typography.body,
        fontWeight: '600',
        marginBottom: theme.spacing.xs,
        color: theme.colors.text,
        marginLeft: theme.spacing.s,
    },
    labelFocused: {
        color: theme.colors.primary,
    },
    inputWrapper: {
        borderWidth: 2,
        borderRadius: theme.borderRadius.xl,
        backgroundColor: theme.colors.card,
    },
    input: {
        height: 56,
        paddingHorizontal: theme.spacing.l,
        fontSize: 16,
        color: theme.colors.text,
    },
    errorText: {
        fontSize: 14,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
        marginLeft: theme.spacing.s,
    },
});

export default Input;
