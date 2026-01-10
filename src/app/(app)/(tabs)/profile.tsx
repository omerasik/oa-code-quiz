import React, { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { View, Text, StyleSheet, ScrollView, Alert, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { theme } from '../../../style/theme';
import { useAuth } from '../../../core/modules/auth/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../components/design/Button';
import Input from '../../../components/design/Input';
import AvatarUpload from '../../../components/design/AvatarUpload';
import { supabase } from '../../../core/network/supabase/client';
import { decode } from 'base64-arraybuffer';
import { UserBadge } from '../../../core/modules/database/types';
import { notificationService } from '../../../core/services/notificationService';

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [nickname, setNickname] = useState(user?.user_metadata?.nickname || '');
    const [password, setPassword] = useState('');

    const [soundEnabled, setSoundEnabled] = useState(true);
    const [vibrationEnabled, setVibrationEnabled] = useState(true);
    const [notificationEnabled, setNotificationEnabled] = useState(false);
    const [badges, setBadges] = useState<UserBadge[]>([]);

    useEffect(() => {
        fetchBadges();
    }, []);

    const fetchBadges = async () => {
        if (!user) return;
        const { data } = await supabase
            .from('user_badges')
            .select('*, badge:badges(*)')
            .eq('user_id', user.id);

        if (data) setBadges(data as any);
    };

    const handleUpdateProfile = async () => {
        setLoading(true);
        try {
            const updates: any = {
                data: { nickname: nickname }
            };

            if (password.length > 0) {
                updates.password = password;
            }

            const { error } = await supabase.auth.updateUser(updates);

            await supabase.from('profiles').update({ nickname: nickname }).eq('id', user?.id);

            if (error) throw error;
            Alert.alert('Succes', 'Profiel bijgewerkt!');
            setPassword('');
        } catch (error: any) {
            Alert.alert('Fout', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarUpdate = async (uri: string | null, base64: string | null) => {
        if (!base64 || !user) return;

        try {
            const fileName = `${user.id}/${Date.now()}.jpg`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(base64), { contentType: 'image/jpeg', upsert: true });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);

            await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
            await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);


            queryClient.invalidateQueries({ queryKey: ['profile'] });

            Alert.alert("Succes", "Avatar bijgewerkt!");
        } catch (error: any) {
            Alert.alert("Fout", "Kon avatar niet uploaden.");
        }
    };

    const handleNotificationToggle = async (value: boolean) => {
        setNotificationEnabled(value);
        if (value) {
            const hasPermission = await notificationService.registerForPushNotificationsAsync();
            if (hasPermission) {
                await notificationService.scheduleDailyReminder();
                Alert.alert("Meldingen", "Dagelijkse herinnering ingesteld om 18:00");
            } else {
                setNotificationEnabled(false);
            }
        } else {
            await notificationService.cancelAllNotifications();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.title}>Profiel</Text>

                    <View style={styles.section}>
                        <AvatarUpload onImageSelected={handleAvatarUpdate} />
                        <Text style={styles.email}>{user?.email}</Text>

                        {badges.length > 0 && (
                            <View style={styles.badgesContainer}>
                                <Text style={styles.sectionTitle}>Jouw Badges</Text>
                                <View style={styles.badgesGrid}>
                                    {badges.map((userBadge) => (
                                        <View key={userBadge.id} style={styles.badgeItem}>
                                            <Text style={styles.badgeIcon}>{userBadge.badge?.icon}</Text>
                                            <Text style={styles.badgeName}>{userBadge.badge?.name}</Text>
                                            <Text style={styles.badgeDescription}>{userBadge.badge?.description}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Gegevens</Text>
                        <Input
                            label="Nickname"
                            value={nickname}
                            onChangeText={setNickname}
                        />
                        <Input
                            label="Nieuw Wachtwoord (Optioneel)"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                        <Button
                            title="Opslaan"
                            onPress={handleUpdateProfile}
                            loading={loading}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Instellingen</Text>

                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Geluid</Text>
                            <Switch
                                value={soundEnabled}
                                onValueChange={setSoundEnabled}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                            />
                        </View>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Trillingen</Text>
                            <Switch
                                value={vibrationEnabled}
                                onValueChange={setVibrationEnabled}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                            />
                        </View>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Meldingen (Dagelijks 18:00)</Text>
                            <Switch
                                value={notificationEnabled}
                                onValueChange={handleNotificationToggle}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                            />
                        </View>
                    </View>

                    <Button
                        title="Uitloggen"
                        onPress={signOut}
                        variant="outline"
                        style={styles.logoutButton}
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
    content: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxl,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.l,
        color: theme.colors.primary,
    },
    section: {
        marginBottom: theme.spacing.xl,
        backgroundColor: theme.colors.card,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
    },
    sectionTitle: {
        ...theme.typography.h2,
        fontSize: 18,
        marginBottom: theme.spacing.m,
        color: theme.colors.text,
    },
    email: {
        textAlign: 'center',
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.m,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: theme.spacing.s,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    settingText: {
        ...theme.typography.body,
    },
    logoutButton: {
        marginTop: theme.spacing.m,
        borderColor: theme.colors.error,
    },
    badgesContainer: {
        marginTop: theme.spacing.m,
        alignItems: 'center',
        width: '100%',
    },
    badgesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: theme.spacing.m,
    },
    badgeItem: {
        alignItems: 'center',
        width: 100,
        marginBottom: theme.spacing.s,
    },
    badgeIcon: {
        fontSize: 32,
        marginBottom: 4,
    },
    badgeName: {
        fontSize: 10,
        textAlign: 'center',
        color: theme.colors.text,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    badgeDescription: {
        fontSize: 10,
        textAlign: 'center',
        color: theme.colors.textSecondary,
        lineHeight: 12,
    },
});
