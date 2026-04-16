import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RemoteImage from '@design/RemoteImage';
import { theme } from '@style/theme';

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

const Card = ({
    title,
    subtitle,
    onPress,
    imageUrl,
    icon = 'school-outline',
    progress,
    disabled = false,
    highScore,
}: CardProps) => {
    const boundedProgress = Math.max(0, Math.min(100, progress || 0));

    return (
        <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [pressed && styles.pressed]}>
            <View style={[styles.card, theme.shadows.card, disabled && styles.disabled]}>
                <RemoteImage
                    uri={imageUrl}
                    label={imageUrl ? null : title}
                    size={64}
                    fallbackIcon={icon}
                    containerStyle={styles.imageWrap}
                />

                <View style={styles.content}>
                    <View style={styles.topRow}>
                        <Text style={styles.title} numberOfLines={1}>
                            {title}
                        </Text>
                        {highScore !== undefined ? (
                            <View style={styles.scoreBadge}>
                                <Ionicons name="trophy" size={13} color={theme.colors.warning} />
                                <Text style={styles.scoreBadgeText}>{highScore}</Text>
                            </View>
                        ) : null}
                    </View>

                    {subtitle ? (
                        <Text style={styles.subtitle} numberOfLines={2}>
                            {subtitle}
                        </Text>
                    ) : null}

                    <View style={styles.footerRow}>
                        <View style={styles.progressTrack}>
                            <View style={[styles.progressFill, { width: `${boundedProgress}%` }]} />
                        </View>
                        <Text style={styles.progressText}>{boundedProgress}%</Text>
                    </View>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    pressed: {
        opacity: 0.94,
    },
    disabled: {
        opacity: 0.6,
    },
    imageWrap: {
        marginRight: theme.spacing.m,
    },
    content: {
        flex: 1,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.s,
        marginBottom: 6,
    },
    title: {
        ...theme.typography.h3,
        flex: 1,
    },
    subtitle: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: theme.spacing.m,
        gap: theme.spacing.s,
    },
    progressTrack: {
        flex: 1,
        height: 8,
        borderRadius: theme.borderRadius.pill,
        backgroundColor: theme.colors.surfaceMuted,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: theme.borderRadius.pill,
        backgroundColor: theme.colors.primary,
    },
    progressText: {
        ...theme.typography.caption,
        fontWeight: '700',
        color: theme.colors.text,
        minWidth: 36,
        textAlign: 'right',
    },
    scoreBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: theme.colors.warningSoft,
        borderRadius: theme.borderRadius.pill,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    scoreBadgeText: {
        ...theme.typography.caption,
        fontWeight: '700',
        color: theme.colors.warning,
    },
});

export default Card;
