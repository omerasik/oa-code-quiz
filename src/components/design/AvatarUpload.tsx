import React, { useState } from 'react';
import { View, StyleSheet, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../style/theme';
import { Ionicons } from '@expo/vector-icons';

type AvatarUploadProps = {
    onImageSelected: (uri: string | null, base64: string | null) => void;
    size?: number;
};

const AvatarUpload = ({ onImageSelected, size = 100 }: AvatarUploadProps) => {
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        try {
            setLoading(true);
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
                base64: true,
            });

            if (!result.canceled) {
                setImage(result.assets[0].uri);
                onImageSelected(result.assets[0].uri, result.assets[0].base64 || null);
            }
        } catch (error) {
            Alert.alert('Fout', 'Kon afbeelding niet laden.');
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        if (image) {
            return (
                <Image
                    source={{ uri: image }}
                    style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
                />
            );
        }
        return (
            <View style={styles.placeholderContent}>
                {loading ? (
                    <ActivityIndicator color={theme.colors.primary} />
                ) : (
                    <Ionicons name="camera" size={32} color={theme.colors.primary} />
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Pressable
                onPress={pickImage}
                style={({ pressed }) => [
                    styles.avatarPlaceholder,
                    { width: size, height: size, borderRadius: size / 2 },
                    pressed && styles.pressed
                ]}
            >
                {renderContent()}
                <View style={styles.editBadge}>
                    <Ionicons name="pencil" size={12} color="white" />
                </View>
            </Pressable>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    avatarPlaceholder: {
        backgroundColor: theme.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.border,
        position: 'relative',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    avatar: {
        resizeMode: 'cover',
    },
    placeholderContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.secondary,
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
    },
    pressed: {
        opacity: 0.9,
    },
});

export default AvatarUpload;
