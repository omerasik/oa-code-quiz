import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { theme } from '@style/theme';

type ButtonProps = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    loading?: boolean;
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
};

const Button = ({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    style,
}: ButtonProps) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const isDisabled = disabled || loading;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.985,
            useNativeDriver: true,
            speed: 18,
            bounciness: 6,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 18,
            bounciness: 6,
        }).start();
    };

    const palette = {
        primary: {
            backgroundColor: theme.colors.secondary,
            borderColor: theme.colors.secondary,
            textColor: theme.colors.white,
        },
        secondary: {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
            textColor: theme.colors.white,
        },
        outline: {
            backgroundColor: theme.colors.white,
            borderColor: theme.colors.borderStrong,
            textColor: theme.colors.text,
        },
        ghost: {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            textColor: theme.colors.textSecondary,
        },
    }[variant];

    return (
        <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={isDisabled}
        >
            <Animated.View
                style={[
                    styles.button,
                    theme.shadows.card,
                    {
                        backgroundColor: isDisabled ? theme.colors.surfaceStrong : palette.backgroundColor,
                        borderColor: isDisabled ? theme.colors.border : palette.borderColor,
                        opacity: isDisabled ? 0.8 : 1,
                        transform: [{ scale: scaleAnim }],
                    },
                    variant === 'ghost' && styles.ghostButton,
                    style,
                ]}
            >
                {loading ? (
                    <ActivityIndicator color={palette.textColor} />
                ) : (
                    <Text
                        style={[
                            styles.text,
                            {
                                color: isDisabled ? theme.colors.textMuted : palette.textColor,
                            },
                        ]}
                    >
                        {title}
                    </Text>
                )}
            </Animated.View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        minHeight: 56,
        borderRadius: theme.borderRadius.pill,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.l,
        borderWidth: 1,
    },
    ghostButton: {
        shadowOpacity: 0,
        elevation: 0,
    },
    text: {
        ...theme.typography.button,
        textAlign: 'center',
    },
});

export default Button;
