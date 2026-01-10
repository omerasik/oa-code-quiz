import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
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
    const [birthDay, setBirthDay] = useState('1');
    const [birthMonth, setBirthMonth] = useState('1');
    const [birthYear, setBirthYear] = useState('2000');

    const { control, handleSubmit, formState: { errors }, setValue, watch } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            birthDate: new Date(2000, 0, 1),
        },
    });

    const updateBirthDate = (day: string, month: string, year: string) => {
        const d = parseInt(day) || 1;
        const m = parseInt(month) - 1 || 0;
        const y = parseInt(year) || 2000;
        if (y >= 1950 && y <= new Date().getFullYear() && m >= 0 && m <= 11 && d >= 1 && d <= 31) {
            setValue('birthDate', new Date(y, m, d));
        }
    };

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
                    .update({
                        role: userRole,
                        birth_date: data.birthDate.toISOString().split('T')[0],
                        nickname: data.nickname,
                        first_name: data.firstName,
                        last_name: data.lastName
                    })
                    .eq('id', authData.user.id);

                if (avatarBase64) {
                    const publicUrl = await uploadAvatar(authData.user.id);

                    if (publicUrl) {
                        await supabase
                            .from('profiles')
                            .update({ avatar_url: publicUrl })
                            .eq('id', authData.user.id);


                        await supabase.auth.updateUser({
                            data: { avatar_url: publicUrl }
                        });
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
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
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
                                placeholder="Omer"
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
                                placeholder="Asik"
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
                                placeholder="omera"
                                value={value}
                                onChangeText={onChange}
                                error={errors.nickname?.message}
                            />
                        )}
                    />

                    <View style={styles.datePickerContainer}>
                        <Text style={styles.dateLabel}>Geboortedatum</Text>
                        <View style={styles.dateInputRow}>
                            <View style={styles.dateInputWrapper}>
                                <Text style={styles.dateInputLabel}>Dag</Text>
                                <Input
                                    placeholder="1"
                                    value={birthDay}
                                    onChangeText={(val) => {
                                        setBirthDay(val);
                                        updateBirthDate(val, birthMonth, birthYear);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                />
                            </View>
                            <View style={styles.dateInputWrapper}>
                                <Text style={styles.dateInputLabel}>Maand</Text>
                                <Input
                                    placeholder="1"
                                    value={birthMonth}
                                    onChangeText={(val) => {
                                        setBirthMonth(val);
                                        updateBirthDate(birthDay, val, birthYear);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                />
                            </View>
                            <View style={styles.dateInputWrapperLarge}>
                                <Text style={styles.dateInputLabel}>Jaar</Text>
                                <Input
                                    placeholder="2000"
                                    value={birthYear}
                                    onChangeText={(val) => {
                                        setBirthYear(val);
                                        updateBirthDate(birthDay, birthMonth, val);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                />
                            </View>
                        </View>
                        {errors.birthDate && (
                            <Text style={styles.errorText}>{errors.birthDate.message}</Text>
                        )}
                    </View>

                    <Controller
                        control={control}
                        name="email"
                        render={({ field: { onChange, value } }) => (
                            <Input
                                label="Email"
                                placeholder="omerasik@student.arteveldehs.be"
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
            </KeyboardAvoidingView>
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
        marginBottom: theme.spacing.s,
        color: theme.colors.text,
    },
    dateInputRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
    },
    dateInputWrapper: {
        flex: 1,
    },
    dateInputWrapperLarge: {
        flex: 1.5,
    },
    dateInputLabel: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginBottom: 4,
    },
    errorText: {
        fontSize: 14,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
    },
    doneButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        alignItems: 'center',
        borderRadius: theme.borderRadius.m,
        marginTop: theme.spacing.s,
    },
    doneButtonText: {
        color: '#ffffff',
        fontWeight: '600',
        fontSize: 16,
    },
});
