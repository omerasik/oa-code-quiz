import React from 'react';
import { Pressable, Text, StyleSheet, View, Image } from 'react-native';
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
    const renderImage = () => {
        if (imageUrl) {
            return <Image source={{ uri: imageUrl }} style={styles.image} />;
        }
        return (
            <View style={styles.iconContainer}>
                <Ionicons name={icon || 'book'} size={32} color={theme.colors.primary} />
            </View>
        );
    };

    return (
        <Pressable
            style={({ pressed }) => [
                styles.card,
                pressed && styles.pressed,
                disabled && styles.disabled
            ]}
            onPress={onPress}
            disabled={disabled}
        >
            {renderImage()}
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                {progress !== undefined && progress > 0 && (
                    <View style={styles.progressContainer}>
                        <View style={[styles.progressBar, { width: `${progress}%` }]} />
                        <Text style={styles.progressText}>{progress}% voltooid</Text>
                    </View>
                )}
                {highScore !== undefined && (
                    <Text style={styles.highScoreText}>🏆 Hoogste score: {highScore}</Text>
                )}
                {disabled && (
                    <Text style={styles.completedText}>✅ Voltooid</Text>
                )}
            </View>
            <View style={styles.arrow}>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: theme.borderRadius.s,
        backgroundColor: theme.colors.background,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: theme.borderRadius.s,
        backgroundColor: '#eff6ff', // Light blue
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        marginLeft: theme.spacing.m,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: 2,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    arrow: {
        marginLeft: theme.spacing.s,
    },
    pressed: {
        opacity: 0.9,
    },
    disabled: {
        opacity: 0.6,
    },
    progressContainer: {
        marginTop: theme.spacing.xs,
        height: 4,
        backgroundColor: theme.colors.border,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: theme.colors.success,
        borderRadius: 2,
    },
    progressText: {
        fontSize: 12,
        color: theme.colors.success,
        marginTop: 2,
    },
    highScoreText: {
        fontSize: 12,
        color: theme.colors.warning,
        marginTop: theme.spacing.xs,
    },
    completedText: {
        fontSize: 12,
        color: theme.colors.success,
        marginTop: theme.spacing.xs,
        fontWeight: '600',
    },
});

export default Card;
