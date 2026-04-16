import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '@core/network/supabase/client';
import Button from '@design/Button';
import Input from '@design/Input';
import { theme } from '@style/theme';

const loginSchema = z.object({
    email: z.string().email('Vul een geldig e-mailadres in'),
    password: z.string().min(6, 'Je wachtwoord moet minstens 6 tekens hebben'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onLogin = async (data: LoginFormData) => {
        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email: data.email.trim(),
            password: data.password,
        });

        if (error) {
            Alert.alert('Inloggen mislukt', error.message);
        }

        setLoading(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <View style={styles.heroCard}>
                        <View style={styles.heroBadge}>
                            <Ionicons name="sparkles-outline" size={16} color={theme.colors.primary} />
                            <Text style={styles.heroBadgeText}>Modern quiz platform</Text>
                        </View>
                        <Text style={styles.title}>Welkom terug</Text>
                        <Text style={styles.subtitle}>
                            Log in om je voortgang te bekijken, quizzen te starten en je scores live bij te houden.
                        </Text>

                        <View style={styles.metricRow}>
                            <View style={styles.metricCard}>
                                <Text style={styles.metricValue}>Realtime</Text>
                                <Text style={styles.metricLabel}>Progressie</Text>
                            </View>
                            <View style={styles.metricCard}>
                                <Text style={styles.metricValue}>Supabase</Text>
                                <Text style={styles.metricLabel}>Veilige auth</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.sectionTitle}>Inloggen</Text>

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

                        <Button title="Inloggen" onPress={handleSubmit(onLogin)} loading={loading} />

                        <Pressable onPress={() => router.push('/(auth)/register')}>
                            <Text style={styles.linkText}>
                                Nog geen account? <Text style={styles.linkStrong}>Maak er hier een aan</Text>
                            </Text>
                        </Pressable>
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
        flexGrow: 1,
        padding: theme.spacing.l,
        justifyContent: 'center',
    },
    heroCard: {
        backgroundColor: theme.colors.secondary,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        marginBottom: theme.spacing.l,
        ...theme.shadows.floating,
    },
    heroBadge: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.xs,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: theme.borderRadius.pill,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginBottom: theme.spacing.m,
    },
    heroBadgeText: {
        ...theme.typography.caption,
        color: theme.colors.white,
        fontWeight: '700',
    },
    title: {
        ...theme.typography.h1,
        color: theme.colors.white,
        marginBottom: theme.spacing.s,
    },
    subtitle: {
        ...theme.typography.body,
        color: 'rgba(255,255,255,0.76)',
    },
    metricRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
        marginTop: theme.spacing.l,
    },
    metricCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
    },
    metricValue: {
        ...theme.typography.h3,
        color: theme.colors.white,
        marginBottom: 4,
    },
    metricLabel: {
        ...theme.typography.caption,
        color: 'rgba(255,255,255,0.76)',
    },
    formCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    linkText: {
        ...theme.typography.body,
        textAlign: 'center',
        marginTop: theme.spacing.m,
    },
    linkStrong: {
        color: theme.colors.primary,
        fontWeight: '700',
    },
});
