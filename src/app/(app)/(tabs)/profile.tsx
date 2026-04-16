import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { decode } from 'base64-arraybuffer';
import { supabase } from '@core/network/supabase/client';
import { UserBadge } from '@core/modules/database/types';
import { useAuth } from '@core/modules/auth/AuthContext';
import { notificationService } from '@core/services/notificationService';
import AvatarUpload from '@design/AvatarUpload';
import Button from '@design/Button';
import Input from '@design/Input';
import RemoteImage from '@design/RemoteImage';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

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

    const profileQuery = useQuery({
        queryKey: ['profile', user?.id],
        queryFn: async () => {
            if (!user) return null;
            const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    useEffect(() => {
        const fetchBadges = async () => {
            if (!user) return;
            const { data, error } = await supabase.from('user_badges').select('*, badge:badges(*)').eq('user_id', user.id);
            if (!error && data) setBadges(data as UserBadge[]);
        };

        fetchBadges();
    }, [user]);

    useEffect(() => {
        if (profileQuery.data?.nickname) setNickname(profileQuery.data.nickname);
    }, [profileQuery.data?.nickname]);

    const handleUpdateProfile = async () => {
        if (!user) return;
        setLoading(true);

        try {
            const updates: { password?: string; data: { nickname: string } } = { data: { nickname } };
            if (password.trim()) updates.password = password.trim();

            const { error } = await supabase.auth.updateUser(updates);
            if (error) throw error;

            const { error: profileError } = await supabase.from('profiles').upsert({ id: user.id, nickname });
            if (profileError) throw profileError;

            await queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
            setPassword('');
            Alert.alert('Profiel opgeslagen', 'Je profielgegevens zijn bijgewerkt.');
        } catch (error: any) {
            Alert.alert('Opslaan mislukt', error.message || 'Er trad een fout op tijdens het opslaan.');
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarUpdate = async (_uri: string | null, base64: string | null) => {
        if (!base64 || !user) return;

        try {
            const fileName = `${user.id}/${Date.now()}.jpg`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(base64), { contentType: 'image/jpeg', upsert: true });

            if (uploadError) throw uploadError;

            const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
            const publicUrl = data.publicUrl;

            await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
            await supabase.from('profiles').upsert({ id: user.id, avatar_url: publicUrl, nickname });
            await queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
            Alert.alert('Avatar bijgewerkt', 'Je profielfoto is succesvol vernieuwd.');
        } catch (_error) {
            Alert.alert('Upload mislukt', 'De avatar kon niet worden geüpload.');
        }
    };

    const handleNotificationToggle = async (value: boolean) => {
        setNotificationEnabled(value);

        if (value) {
            const allowed = await notificationService.registerForPushNotificationsAsync();
            if (!allowed) {
                setNotificationEnabled(false);
                return;
            }

            await notificationService.scheduleDailyReminder();
            Alert.alert('Meldingen actief', 'Dagelijkse herinnering ingesteld om 18:00.');
            return;
        }

        await notificationService.cancelAllNotifications();
    };

    if (profileQuery.isLoading) {
        return <StateView title="Profiel laden" message="Je accountgegevens worden opgehaald." loading />;
    }

    if (profileQuery.error || !user) {
        return (
            <StateView
                title="Profiel niet beschikbaar"
                message="Controleer je verbinding en probeer opnieuw."
                actionLabel="Opnieuw proberen"
                onAction={() => profileQuery.refetch()}
            />
        );
    }

    const profile = profileQuery.data;
    const displayName =
        profile?.nickname || [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || user.email || 'Gebruiker';

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={styles.hero}>
                        <View style={styles.heroTop}>
                            <RemoteImage
                                uri={profile?.avatar_url || user.user_metadata?.avatar_url}
                                label={displayName}
                                size={76}
                                fallbackIcon="person-outline"
                            />
                            <View style={styles.heroInfo}>
                                <Text style={styles.heroTitle}>{displayName}</Text>
                                <Text style={styles.heroSubtitle}>{user.email}</Text>
                            </View>
                        </View>
                        <View style={styles.heroMetaRow}>
                            <View style={styles.heroMetaCard}>
                                <Text style={styles.heroMetaValue}>{profile?.total_score || 0}</Text>
                                <Text style={styles.heroMetaLabel}>Punten</Text>
                            </View>
                            <View style={styles.heroMetaCard}>
                                <Text style={styles.heroMetaValue}>{badges.length}</Text>
                                <Text style={styles.heroMetaLabel}>Badges</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Profielfoto</Text>
                        <AvatarUpload
                            onImageSelected={handleAvatarUpdate}
                            currentUri={profile?.avatar_url || user.user_metadata?.avatar_url}
                            label={displayName}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Gegevens</Text>
                        <Input label="Nickname" value={nickname} onChangeText={setNickname} />
                        <Input
                            label="Nieuw wachtwoord"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                            hint="Laat leeg als je je wachtwoord niet wilt wijzigen."
                        />
                        <Button title="Profiel opslaan" onPress={handleUpdateProfile} loading={loading} />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Instellingen</Text>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Geluid</Text>
                            <Switch value={soundEnabled} onValueChange={setSoundEnabled} trackColor={{ true: theme.colors.primary }} />
                        </View>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Trillingen</Text>
                            <Switch value={vibrationEnabled} onValueChange={setVibrationEnabled} trackColor={{ true: theme.colors.primary }} />
                        </View>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingText}>Dagelijkse melding 18:00</Text>
                            <Switch
                                value={notificationEnabled}
                                onValueChange={handleNotificationToggle}
                                trackColor={{ true: theme.colors.primary }}
                            />
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Badges</Text>
                        {badges.length ? (
                            <View style={styles.badgeGrid}>
                                {badges.map((userBadge) => (
                                    <View key={userBadge.id} style={styles.badgeCard}>
                                        <Text style={styles.badgeIcon}>{userBadge.badge?.icon || '🏅'}</Text>
                                        <Text style={styles.badgeName}>{userBadge.badge?.name || 'Badge'}</Text>
                                        <Text style={styles.badgeDescription}>
                                            {userBadge.badge?.description || 'Geen beschrijving beschikbaar'}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text style={styles.badgeEmpty}>Verdien je eerste badge door een quiz af te werken.</Text>
                        )}
                    </View>

                    <Button title="Uitloggen" onPress={signOut} variant="outline" style={styles.logoutButton} />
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
    content: {
        padding: theme.spacing.l,
        paddingBottom: theme.spacing.xxxl,
    },
    hero: {
        backgroundColor: theme.colors.secondary,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        marginBottom: theme.spacing.l,
        ...theme.shadows.floating,
    },
    heroTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.m,
    },
    heroInfo: {
        flex: 1,
    },
    heroTitle: {
        ...theme.typography.h2,
        color: theme.colors.white,
        marginBottom: 4,
    },
    heroSubtitle: {
        ...theme.typography.body,
        color: 'rgba(255,255,255,0.8)',
    },
    heroMetaRow: {
        flexDirection: 'row',
        gap: theme.spacing.s,
        marginTop: theme.spacing.l,
    },
    heroMetaCard: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
    },
    heroMetaValue: {
        ...theme.typography.h3,
        color: theme.colors.white,
    },
    heroMetaLabel: {
        ...theme.typography.caption,
        color: 'rgba(255,255,255,0.74)',
        marginTop: 4,
    },
    section: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        marginBottom: theme.spacing.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    sectionTitle: {
        ...theme.typography.h3,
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
        flex: 1,
        paddingRight: theme.spacing.m,
    },
    badgeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.s,
    },
    badgeCard: {
        width: '48%',
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
    },
    badgeIcon: {
        fontSize: 24,
        marginBottom: theme.spacing.s,
    },
    badgeName: {
        ...theme.typography.bodyStrong,
        marginBottom: 4,
    },
    badgeDescription: {
        ...theme.typography.caption,
    },
    badgeEmpty: {
        ...theme.typography.body,
    },
    logoutButton: {
        marginTop: theme.spacing.s,
    },
});
