import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { decode } from 'base64-arraybuffer';
import { useRouter } from 'expo-router';
import { supabase } from '@core/network/supabase/client';
import { getRoleFromEmail } from '@core/modules/auth/AuthContext';
import AvatarUpload from '@design/AvatarUpload';
import Button from '@design/Button';
import Input from '@design/Input';
import { theme } from '@style/theme';

const registerSchema = z
    .object({
        firstName: z.string().min(2, 'Voornaam is verplicht'),
        lastName: z.string().min(2, 'Achternaam is verplicht'),
        nickname: z.string().min(2, 'Nickname is verplicht'),
        birthDate: z.date({ message: 'Geboortedatum is verplicht' }),
        email: z.string().email('Vul een geldig e-mailadres in'),
        password: z.string().min(6, 'Wachtwoord moet minimaal 6 tekens bevatten'),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Wachtwoorden komen niet overeen',
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [avatarBase64, setAvatarBase64] = useState<string | null>(null);
    const [birthDay, setBirthDay] = useState('1');
    const [birthMonth, setBirthMonth] = useState('1');
    const [birthYear, setBirthYear] = useState('2000');

    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            birthDate: new Date(2000, 0, 1),
        },
    });

    const updateBirthDate = (day: string, month: string, year: string) => {
        const d = parseInt(day, 10) || 1;
        const m = (parseInt(month, 10) || 1) - 1;
        const y = parseInt(year, 10) || 2000;

        if (y >= 1950 && y <= new Date().getFullYear() && m >= 0 && m <= 11 && d >= 1 && d <= 31) {
            setValue('birthDate', new Date(y, m, d), { shouldValidate: true });
        }
    };

    const uploadAvatar = async (userId: string) => {
        if (!avatarBase64) return null;

        const fileName = `${userId}/${Date.now()}.jpg`;
        const { error } = await supabase.storage.from('avatars').upload(fileName, decode(avatarBase64), {
            contentType: 'image/jpeg',
            upsert: true,
        });

        if (error) {
            return null;
        }

        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
        return data.publicUrl;
    };

    const onRegister = async (data: RegisterFormData) => {
        setLoading(true);

        try {
            const role = getRoleFromEmail(data.email.trim());
            const fullName = `${data.firstName} ${data.lastName}`.trim();
            const birthDateIso = data.birthDate.toISOString().split('T')[0];

            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email.trim(),
                password: data.password,
                options: {
                    data: {
                        full_name: fullName,
                        first_name: data.firstName,
                        last_name: data.lastName,
                        nickname: data.nickname,
                        birth_date: birthDateIso,
                        role,
                    },
                },
            });

            if (authError) throw authError;
            if (!authData.user) throw new Error('Gebruiker kon niet worden aangemaakt.');

            let avatarUrl: string | null = null;
            if (avatarBase64) {
                avatarUrl = await uploadAvatar(authData.user.id);
            }

            const { error: profileError } = await supabase.from('profiles').upsert({
                id: authData.user.id,
                role,
                birth_date: birthDateIso,
                nickname: data.nickname,
                first_name: data.firstName,
                last_name: data.lastName,
                avatar_url: avatarUrl,
            });

            if (profileError) throw profileError;

            if (avatarUrl) {
                await supabase.auth.updateUser({
                    data: {
                        avatar_url: avatarUrl,
                        nickname: data.nickname,
                    },
                });
            }

            Alert.alert(
                'Account aangemaakt',
                'Je account is klaar. Log in om de app te verkennen.',
                [{ text: 'Verder', onPress: () => router.back() }]
            );
        } catch (error: any) {
            Alert.alert('Registratie mislukt', error.message || 'Er ging iets mis tijdens het registreren.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <View style={styles.heroCard}>
                        <Text style={styles.heroEyebrow}>Nieuwe gebruiker</Text>
                        <Text style={styles.heroTitle}>Maak je profiel professioneel compleet</Text>
                        <Text style={styles.heroSubtitle}>
                            We bewaren je basisgegevens, avatar en rol veilig zodat de app je ervaring kan personaliseren.
                        </Text>
                    </View>

                    <View style={styles.formCard}>
                        <AvatarUpload onImageSelected={(_uri, base64) => setAvatarBase64(base64)} label="Nieuw profiel" />

                        <Controller
                            control={control}
                            name="firstName"
                            render={({ field: { onChange, value } }) => (
                                <Input label="Voornaam" placeholder="Omer" value={value} onChangeText={onChange} error={errors.firstName?.message} />
                            )}
                        />

                        <Controller
                            control={control}
                            name="lastName"
                            render={({ field: { onChange, value } }) => (
                                <Input label="Achternaam" placeholder="Asik" value={value} onChangeText={onChange} error={errors.lastName?.message} />
                            )}
                        />

                        <Controller
                            control={control}
                            name="nickname"
                            render={({ field: { onChange, value } }) => (
                                <Input label="Nickname" placeholder="omera" value={value} onChangeText={onChange} error={errors.nickname?.message} />
                            )}
                        />

                        <View style={styles.dateContainer}>
                            <Text style={styles.dateTitle}>Geboortedatum</Text>
                            <View style={styles.dateRow}>
                                <Input
                                    label="Dag"
                                    placeholder="1"
                                    value={birthDay}
                                    onChangeText={(value) => {
                                        setBirthDay(value);
                                        updateBirthDate(value, birthMonth, birthYear);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    containerStyle={styles.dateField}
                                />
                                <Input
                                    label="Maand"
                                    placeholder="1"
                                    value={birthMonth}
                                    onChangeText={(value) => {
                                        setBirthMonth(value);
                                        updateBirthDate(birthDay, value, birthYear);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    containerStyle={styles.dateField}
                                />
                                <Input
                                    label="Jaar"
                                    placeholder="2000"
                                    value={birthYear}
                                    onChangeText={(value) => {
                                        setBirthYear(value);
                                        updateBirthDate(birthDay, birthMonth, value);
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    containerStyle={[styles.dateField, styles.yearField]}
                                />
                            </View>
                            {errors.birthDate ? <Text style={styles.errorText}>{errors.birthDate.message}</Text> : null}
                        </View>

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    label="E-mail"
                                    placeholder="naam@student.arteveldehs.be"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.email?.message}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    hint="Artevelde e-mail bepaalt automatisch student of docent."
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="password"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    label="Wachtwoord"
                                    placeholder="Minstens 6 tekens"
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
                                    label="Bevestig wachtwoord"
                                    placeholder="Herhaal je wachtwoord"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.confirmPassword?.message}
                                    secureTextEntry
                                />
                            )}
                        />

                        <Button title="Account aanmaken" onPress={handleSubmit(onRegister)} loading={loading} />
                        <Button title="Terug naar login" variant="ghost" onPress={() => router.back()} style={styles.backButton} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContent: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxxl,
    },
    heroCard: {
        backgroundColor: theme.colors.primary,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        marginBottom: theme.spacing.l,
        ...theme.shadows.floating,
    },
    heroEyebrow: {
        ...theme.typography.overline,
        color: 'rgba(255,255,255,0.78)',
        marginBottom: theme.spacing.s,
    },
    heroTitle: {
        ...theme.typography.h1,
        color: theme.colors.white,
        marginBottom: theme.spacing.s,
    },
    heroSubtitle: {
        ...theme.typography.body,
        color: 'rgba(255,255,255,0.82)',
    },
    formCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    dateContainer: {
        marginBottom: theme.spacing.s,
    },
    dateTitle: {
        ...theme.typography.bodyStrong,
        marginBottom: theme.spacing.s,
    },
    dateRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
    },
    dateField: {
        flex: 1,
    },
    yearField: {
        flex: 1.3,
    },
    errorText: {
        ...theme.typography.caption,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
    },
    backButton: {
        marginTop: theme.spacing.s,
    },
});
