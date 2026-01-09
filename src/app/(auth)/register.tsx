import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, Pressable, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../core/network/supabase/client';
import { getRoleFromEmail } from '../../core/modules/auth/AuthContext';
import { theme } from '../../style/theme';
import Button from '../../components/design/Button';
import Input from '../../components/design/Input';
import AvatarUpload from '../../components/design/AvatarUpload';
import { SafeAreaView } from 'react-native-safe-area-context';
import { decode } from 'base64-arraybuffer';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

const registerSchema = z.object({
    firstName: z.string().min(2, 'Voornaam is verplicht'),
    lastName: z.string().min(2, 'Achternaam is verplicht'),
    nickname: z.string().min(2, 'Nickname is verplicht'),
    birthDate: z.date({ message: 'Geboortedatum is verplicht' }),
    email: z.string().email('Ongeldig email adres'),
    password: z.string().min(6, 'Wachtwoord moet minimaal 6 tekens zijn'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Wachtwoorden komen niet overeen",
    path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [avatarBase64, setAvatarBase64] = useState<string | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const { control, handleSubmit, formState: { errors }, setValue, watch } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            birthDate: new Date(2000, 0, 1),
        },
    });

    const birthDate = watch('birthDate');

    const uploadAvatar = async (userId: string) => {
        if (!avatarBase64) return null;

        try {
            const fileName = `${userId}/${Date.now()}.jpg`;
            const { error } = await supabase.storage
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
            return null;
        }
    };

    const onRegister = async (data: RegisterFormData) => {
        setLoading(true);
        try {
            const fullName = `${data.firstName} ${data.lastName}`;

            const userRole = getRoleFromEmail(data.email);

            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: fullName,
                        first_name: data.firstName,
                        last_name: data.lastName,
                        nickname: data.nickname,
                        birth_date: data.birthDate.toISOString().split('T')[0],
                        role: userRole,
                    },
                },
            });

            if (authError) throw authError;

            if (authData.user) {
                await supabase
                    .from('profiles')
                    .update({ role: userRole })
                    .eq('id', authData.user.id);

                if (avatarBase64) {
                    const publicUrl = await uploadAvatar(authData.user.id);

                    if (publicUrl) {
                        await supabase
                            .from('profiles')
                            .update({ avatar_url: publicUrl })
                            .eq('id', authData.user.id);
                    }
                }
            }

            const roleMessage = userRole === 'docent'
                ? 'Je bent geregistreerd als docent!'
                : 'Je bent geregistreerd als student!';
            Alert.alert('Succes', `Account aangemaakt! ${roleMessage}`);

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
                    name="firstName"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Voornaam"
                            placeholder="Jan"
                            value={value}
                            onChangeText={onChange}
                            error={errors.firstName?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Achternaam"
                            placeholder="Jansen"
                            value={value}
                            onChangeText={onChange}
                            error={errors.lastName?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="nickname"
                    render={({ field: { onChange, value } }) => (
                        <Input
                            label="Nickname"
                            placeholder="JanJ"
                            value={value}
                            onChangeText={onChange}
                            error={errors.nickname?.message}
                        />
                    )}
                />

                <View style={styles.datePickerContainer}>
                    <Text style={styles.dateLabel}>Geboortedatum</Text>
                    <Pressable
                        style={styles.dateButton}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text style={styles.dateText}>
                            {birthDate ? birthDate.toLocaleDateString('nl-BE') : 'Selecteer datum'}
                        </Text>
                    </Pressable>
                    {errors.birthDate && (
                        <Text style={styles.errorText}>{errors.birthDate.message}</Text>
                    )}
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={birthDate || new Date(2000, 0, 1)}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        maximumDate={new Date()}
                        minimumDate={new Date(1950, 0, 1)}
                        onChange={(_event: any, selectedDate?: Date) => {
                            setShowDatePicker(Platform.OS === 'ios');
                            if (selectedDate) {
                                setValue('birthDate', selectedDate);
                            }
                        }}
                    />
                )}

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
                    onPress={() => router.back()}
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
    datePickerContainer: {
        marginBottom: theme.spacing.m,
    },
    dateLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: theme.spacing.xs,
        color: theme.colors.text,
    },
    dateButton: {
        height: 50,
        backgroundColor: theme.colors.card,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.borderRadius.m,
        paddingHorizontal: theme.spacing.m,
        justifyContent: 'center',
    },
    dateText: {
        fontSize: 16,
        color: theme.colors.text,
    },
    errorText: {
        fontSize: 14,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
    },
});
