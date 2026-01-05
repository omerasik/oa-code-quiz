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
};

const Card = ({ title, subtitle, onPress, imageUrl, icon }: CardProps) => {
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
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={onPress}
        >
            {renderImage()}
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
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
});

export default Card;
