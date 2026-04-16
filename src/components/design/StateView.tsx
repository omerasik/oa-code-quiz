import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '@design/Button';
import { theme } from '@style/theme';

type StateViewProps = {
    title: string;
    message?: string;
    loading?: boolean;
    icon?: keyof typeof Ionicons.glyphMap;
    actionLabel?: string;
    onAction?: () => void;
};

export default function StateView({
    title,
    message,
    loading = false,
    icon = 'alert-circle-outline',
    actionLabel,
    onAction,
}: StateViewProps) {
    return (
        <View style={styles.container}>
            <View style={styles.iconWrap}>
                {loading ? (
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                ) : (
                    <Ionicons name={icon} size={28} color={theme.colors.primary} />
                )}
            </View>
            <Text style={styles.title}>{title}</Text>
            {!!message && <Text style={styles.message}>{message}</Text>}
            {actionLabel && onAction ? (
                <Button title={actionLabel} onPress={onAction} variant="secondary" style={styles.button} />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.xl,
    },
    iconWrap: {
        width: 68,
        height: 68,
        borderRadius: 34,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primarySoft,
        marginBottom: theme.spacing.m,
    },
    title: {
        ...theme.typography.h3,
        textAlign: 'center',
        marginBottom: theme.spacing.xs,
    },
    message: {
        ...theme.typography.body,
        textAlign: 'center',
        maxWidth: 320,
    },
    button: {
        marginTop: theme.spacing.l,
        minWidth: 180,
    },
});
