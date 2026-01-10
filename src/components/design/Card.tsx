import React from 'react';
import { Pressable, Text, StyleSheet, View, Image, Animated } from 'react-native';
import { theme } from '../../style/theme';
import { Ionicons } from '@expo/vector-icons';

type CardProps = {
    title: string;
    subtitle?: string;
    onPress: () => void;
    imageUrl?: string | null;
    icon?: keyof typeof Ionicons.glyphMap;
    progress?: number;
    disabled?: boolean;
    highScore?: number;
};

const Card = ({ title, subtitle, onPress, imageUrl, icon, progress, disabled, highScore }: CardProps) => {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    return (
        <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
        >
            <Animated.View style={[
                styles.card,
                disabled && styles.disabled,
                { transform: [{ scale: scaleAnim }] }
            ]}>
                <View style={styles.iconContainer}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.image} />
                    ) : (
                        <Ionicons name={icon || 'school'} size={32} color={theme.colors.primary} />
                    )}
                </View>

                <View style={styles.content}>
                    <Text style={styles.title} numberOfLines={1}>{title}</Text>
                    {subtitle && <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>}

                    {progress !== undefined && progress > 0 && (
                        <View style={styles.progressContainer}>
                            <View style={[styles.progressBar, { width: `${progress}%` }]} />
                        </View>
                    )}

                    {highScore !== undefined && (
                        <View style={styles.badgeContainer}>
                            <Text style={styles.badgeText}>🏆 {highScore}</Text>
                        </View>
                    )}
                </View>
            </Animated.View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    pressed: {
        opacity: 0.7,
    },
    disabled: {
        opacity: 0.6,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: theme.borderRadius.m,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.m,
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: theme.borderRadius.m,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: 2,
    },
    subtitle: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    progressContainer: {
        height: 4,
        backgroundColor: theme.colors.border,
        borderRadius: 2,
        marginTop: theme.spacing.s,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: theme.colors.primary,
        borderRadius: 2,
    },
    badgeContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: theme.colors.accent,
        paddingHorizontal: theme.spacing.xs,
        paddingVertical: 2,
        borderRadius: theme.borderRadius.s,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: theme.colors.primary,
    }
});

export default Card;
