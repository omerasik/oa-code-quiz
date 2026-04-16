import React, { useState } from 'react';
import { StyleProp, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import { theme } from '@style/theme';

type InputProps = TextInputProps & {
    label?: string;
    error?: string;
    hint?: string;
    containerStyle?: StyleProp<ViewStyle>;
    inputStyle?: StyleProp<TextStyle>;
};

const Input = ({ label, error, hint, containerStyle, inputStyle, style, ...props }: InputProps) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.container, containerStyle]}>
            {label ? <Text style={styles.label}>{label}</Text> : null}
            <View
                style={[
                    styles.inputWrapper,
                    isFocused && styles.inputWrapperFocused,
                    error && styles.inputWrapperError,
                ]}
            >
                <TextInput
                    style={[styles.input, style as StyleProp<TextStyle>, inputStyle]}
                    placeholderTextColor={theme.colors.textMuted}
                    onFocus={(event) => {
                        setIsFocused(true);
                        props.onFocus?.(event);
                    }}
                    onBlur={(event) => {
                        setIsFocused(false);
                        props.onBlur?.(event);
                    }}
                    {...props}
                />
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {!error && hint ? <Text style={styles.hintText}>{hint}</Text> : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.m,
    },
    label: {
        ...theme.typography.bodyStrong,
        marginBottom: theme.spacing.xs,
    },
    inputWrapper: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
        minHeight: 58,
        justifyContent: 'center',
        ...theme.shadows.card,
    },
    inputWrapperFocused: {
        borderColor: theme.colors.primary,
        shadowOpacity: 0.12,
    },
    inputWrapperError: {
        borderColor: theme.colors.error,
        shadowOpacity: 0,
    },
    input: {
        minHeight: 58,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        color: theme.colors.text,
        fontSize: 16,
    },
    errorText: {
        ...theme.typography.caption,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
        paddingHorizontal: theme.spacing.s,
    },
    hintText: {
        ...theme.typography.caption,
        marginTop: theme.spacing.xs,
        paddingHorizontal: theme.spacing.s,
    },
});

export default Input;
