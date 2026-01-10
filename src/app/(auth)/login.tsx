import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../core/network/supabase/client';
import { theme } from '../../style/theme';
import Button from '../../components/design/Button';
import Input from '../../components/design/Input';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const loginSchema = z.object({
    email: z.string().email('Ongeldig email adres'),
    password: z.string().min(6, 'Wachtwoord moet minimaal 6 tekens zijn'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onLogin = async (data: LoginFormData) => {
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email: data.email,
            password: data.password,
        });

        if (error) {
            Alert.alert('Login fout', error.message);
        }
        setLoading(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <View style={styles.content}>
                    <Text style={styles.title}>Welkom Terug!</Text>
                    <Text style={styles.subtitle}>Login om je quiz skills te testen.</Text>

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

                    <Button
                        title="Inloggen"
                        onPress={handleSubmit(onLogin)}
                        loading={loading}
                        style={styles.button}
                    />

                    <Pressable onPress={() => router.push('/(auth)/register')}>
                        <Text style={styles.linkText}>
                            Nog geen account? <Text style={styles.linkBold}>Registreer hier</Text>
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        flex: 1,
        padding: theme.spacing.l,
        justifyContent: 'center',
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
        color: theme.colors.primary,
    },
    subtitle: {
        ...theme.typography.body,
        marginBottom: theme.spacing.xl,
        color: theme.colors.textSecondary,
    },
    button: {
        marginTop: theme.spacing.m,
    },
    linkText: {
        ...theme.typography.body,
        textAlign: 'center',
        marginTop: theme.spacing.l,
    },
    linkBold: {
        fontWeight: '700',
        color: theme.colors.primary,
    },
});
