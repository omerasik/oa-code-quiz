import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View, ViewStyle } from 'react-native';
import { theme } from '../../style/theme';

type ButtonProps = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
};

const Button = ({ title, onPress, variant = 'primary', loading = false, disabled = false, style }: ButtonProps) => {
    const getBackgroundColor = () => {
        if (disabled) return theme.colors.border;
        if (variant === 'primary') return theme.colors.primary;
        if (variant === 'secondary') return theme.colors.accent;
        if (variant === 'outline') return 'transparent';
        if (variant === 'ghost') return 'transparent';
        return theme.colors.primary;
    };

    const getTextColor = () => {
        if (disabled) return theme.colors.textSecondary;
        if (variant === 'primary') return '#ffffff';
        if (variant === 'secondary') return theme.colors.primary;
        if (variant === 'outline') return theme.colors.primary;
        if (variant === 'ghost') return theme.colors.textSecondary;
        return '#ffffff';
    };

    const buttonStyle = {
        backgroundColor: getBackgroundColor(),
        borderColor: variant === 'outline' ? theme.colors.primary : 'transparent',
        borderWidth: variant === 'outline' ? 2 : 0,
    };

    const content = (
        <View style={[styles.button, buttonStyle, style]}>
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
            )}
        </View>
    );

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || loading}
            style={({ pressed }) => pressed && styles.pressed}
        >
            {content}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 56,
        borderRadius: theme.borderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.l,
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    pressed: {
        opacity: 0.9,
    },
});

export default Button;
