import React, { useMemo, useState } from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@style/theme';

type RemoteImageProps = {
    uri?: string | null;
    label?: string | null;
    size?: number;
    style?: StyleProp<ImageStyle>;
    containerStyle?: StyleProp<ViewStyle>;
    fallbackIcon?: keyof typeof Ionicons.glyphMap;
};

const getInitials = (label?: string | null) => {
    if (!label) return 'Q';

    const parts = label
        .split(' ')
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 2);

    return parts.map((part) => part[0]?.toUpperCase()).join('') || 'Q';
};

export default function RemoteImage({
    uri,
    label,
    size = 48,
    style,
    containerStyle,
    fallbackIcon = 'sparkles-outline',
}: RemoteImageProps) {
    const [hasError, setHasError] = useState(false);
    const initials = useMemo(() => getInitials(label), [label]);
    const shouldShowImage = !!uri && !hasError;

    return (
        <View
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                },
                containerStyle,
            ]}
        >
            {shouldShowImage ? (
                <Image
                    source={{ uri }}
                    style={[
                        {
                            width: size,
                            height: size,
                            borderRadius: size / 2,
                        },
                        style,
                    ]}
                    onError={() => setHasError(true)}
                />
            ) : (
                <View style={styles.fallback}>
                    {label ? (
                        <Text style={styles.initials}>{initials}</Text>
                    ) : (
                        <Ionicons name={fallbackIcon} size={size * 0.42} color={theme.colors.primary} />
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        backgroundColor: theme.colors.surfaceStrong,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    fallback: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primarySoft,
    },
    initials: {
        color: theme.colors.primary,
        fontSize: 16,
        fontWeight: '800',
    },
});
