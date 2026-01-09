import React, { useRef } from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View, ViewStyle, Animated } from 'react-native';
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
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.95,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
        }).start();
    };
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

    return (
        <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled || loading}
        >
            <Animated.View style={[styles.button, buttonStyle, style, { transform: [{ scale: scaleAnim }] }]}>
                {loading ? (
                    <ActivityIndicator color={getTextColor()} />
                ) : (
                    <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
                )}
            </Animated.View>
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
});

export default Button;
