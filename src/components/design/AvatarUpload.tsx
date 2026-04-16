import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import RemoteImage from '@design/RemoteImage';
import { theme } from '@style/theme';

type AvatarUploadProps = {
    onImageSelected: (uri: string | null, base64: string | null) => void;
    size?: number;
    currentUri?: string | null;
    label?: string | null;
};

const AvatarUpload = ({ onImageSelected, size = 100, currentUri, label }: AvatarUploadProps) => {
    const [image, setImage] = useState<string | null>(currentUri || null);
    const [loading, setLoading] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        setImage(currentUri || null);
    }, [currentUri]);

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
            speed: 20,
            bounciness: 8,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 20,
            bounciness: 8,
        }).start();
    };

    const pickImage = async () => {
        try {
            setLoading(true);
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
                Alert.alert('Toegang nodig', 'Geef foto-toegang om een avatar te kiezen.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.6,
                base64: true,
            });

            if (!result.canceled) {
                const selected = result.assets[0];
                setImage(selected.uri);
                onImageSelected(selected.uri, selected.base64 || null);
            }
        } catch (error) {
            Alert.alert('Fout', 'Kon afbeelding niet laden.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Pressable onPress={pickImage} onPressIn={handlePressIn} onPressOut={handlePressOut}>
                <Animated.View
                    style={[
                        styles.avatarShell,
                        theme.shadows.floating,
                        {
                            transform: [{ scale: scaleAnim }],
                            borderRadius: size / 2 + 8,
                        },
                    ]}
                >
                    <RemoteImage
                        uri={image}
                        label={label}
                        size={size}
                        fallbackIcon="camera-outline"
                        containerStyle={styles.avatar}
                    />
                    <View style={styles.editBadge}>
                        {loading ? (
                            <ActivityIndicator size="small" color={theme.colors.white} />
                        ) : (
                            <Ionicons name="camera" size={14} color={theme.colors.white} />
                        )}
                    </View>
                </Animated.View>
            </Pressable>
            <Text style={styles.caption}>Tik om profielfoto te kiezen</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    avatarShell: {
        padding: 8,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    avatar: {
        borderWidth: 0,
    },
    editBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        backgroundColor: theme.colors.secondary,
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.surface,
    },
    caption: {
        ...theme.typography.caption,
        marginTop: theme.spacing.s,
    },
});

export default AvatarUpload;
