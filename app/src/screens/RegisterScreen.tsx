import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../core/network/supabase/client';
import { theme } from '../style/theme';
import Button from '../components/design/Button';
import Input from '../components/design/Input';
import AvatarUpload from '../components/design/AvatarUpload';
import { SafeAreaView } from 'react-native-safe-area-context';
import { decode } from 'base64-arraybuffer';

const registerSchema = z.object({
    fullName: z.string().min(2, 'Volledige naam is verplicht'),
    email: z.string().email('Ongeldig email adres'),
    password: z.string().min(6, 'Wachtwoord moet minimaal 6 tekens zijn'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Wachtwoorden komen niet overeen",
    path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen({ navigation }: any) {
    const [loading, setLoading] = useState(false);
    const [avatarBase64, setAvatarBase64] = useState<string | null>(null);

    const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const uploadAvatar = async (userId: string) => {
        if (!avatarBase64) return null;

        try {
            const fileName = `${userId}/${Date.now()}.jpg`;
            const { data, error } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(avatarBase64), {
                    contentType: 'image/jpeg',
                    upsert: true,
                });

            if (error) throw error;

            const { data: publicUrlData } = supabase.storage
                .from('avatars')
                .getPublicUrl(fileName);

            return publicUrlData.publicUrl;
        } catch (error) {
            console.error('Avatar upload error:', error);
            return null;
        }
    };

    const onRegister = async (data: RegisterFormData) => {
        setLoading(true);
        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: data.fullName,
                    },
                },
            });

            if (authError) throw authError;

            if (authData.user && avatarBase64) {
                const publicUrl = await uploadAvatar(authData.user.id);

                if (publicUrl) {
                    await supabase
                        .from('profiles')
                        .update({ avatar_url: publicUrl })
                        .eq('id', authData.user.id);
                }
            }

            Alert.alert('Succes', 'Account aangemaakt! Je wordt nu ingelogd.');

        } catch (error: any) {
            Alert.alert('Registratie Fout', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Nieuw Account</Text>
                <Text style={styles.subtitle}>Maak een account aan om te starten.</Text>

                <AvatarUpload
                    onImageSelected={(_uri, base64) => setAvatarBase64(base64)}
                />

                <Controller
                    control={control}
                    name="fullName"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Volledige Naam"
                            placeholder="Jan Jansen"
                            value={value}
                            onChangeText={onChange}
                            error={errors.fullName?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Email"
                            placeholder="student@arteveldehs.be"
                            value={value}
                            onChangeText={onChange}
                            error={errors.email?.message}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Wachtwoord"
                            placeholder="******"
                            value={value}
                            onChangeText={onChange}
                            error={errors.password?.message}
                            secureTextEntry
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Bevestig Wachtwoord"
                            placeholder="******"
                            value={value}
                            onChangeText={onChange}
                            error={errors.confirmPassword?.message}
                            secureTextEntry
                        />
                    )}
                />

                <Button
                    title="Registreren"
                    onPress={handleSubmit(onRegister)}
                    loading={loading}
                    style={styles.button}
                />

                <Button
                    title="Terug naar Login"
                    variant="ghost"
                    onPress={() => navigation.goBack()}
                    style={styles.ghostButton}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContent: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxl,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
        color: theme.colors.primary,
        textAlign: 'center',
    },
    subtitle: {
        ...theme.typography.body,
        marginBottom: theme.spacing.xl,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    button: {
        marginTop: theme.spacing.m,
    },
    ghostButton: {
        marginTop: theme.spacing.s,
    },
});
