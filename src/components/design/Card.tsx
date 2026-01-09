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
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.02)',
    },
    pressed: {
        transform: [{ scale: 0.98 }],
    },
    disabled: {
        opacity: 0.6,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: theme.borderRadius.l,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: theme.borderRadius.l,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.s,
    },
    progressContainer: {
        height: 6,
        backgroundColor: '#F3F4F6',
        borderRadius: 3,
        marginTop: theme.spacing.xs,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: theme.colors.success,
        borderRadius: 3,
    },
});

export default Card;
