import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { theme } from '../style/theme';
import { useAuth } from '../core/modules/auth/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/design/Button';
import Input from '../components/design/Input';
import AvatarUpload from '../components/design/AvatarUpload';
import { supabase } from '../core/network/supabase/client';
import { decode } from 'base64-arraybuffer';

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    const [loading, setLoading] = useState(false);
    const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
    const [password, setPassword] = useState('');


    const [soundEnabled, setSoundEnabled] = useState(true);
    const [vibrationEnabled, setVibrationEnabled] = useState(true);

    const handleUpdateProfile = async () => {
        setLoading(true);
        try {
            const updates: any = {
                data: { full_name: fullName }
            };

            if (password.length > 0) {
                updates.password = password;
            }

            const { error } = await supabase.auth.updateUser(updates);

            await supabase.from('profiles').update({ full_name: fullName }).eq('id', user?.id);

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

            Alert.alert("Succes", "Avatar bijgewerkt!");
        } catch (error: any) {
            console.log(error);
            Alert.alert("Fout", "Kon avatar niet uploaden.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Profiel</Text>

                <View style={styles.section}>
                    <AvatarUpload onImageSelected={handleAvatarUpdate} />
                    <Text style={styles.email}>{user?.email}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Gegevens</Text>
                    <Input
                        label="Naam"
                        value={fullName}
                        onChangeText={setFullName}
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
                </View>

                <Button
                    title="Uitloggen"
                    onPress={signOut}
                    variant="outline"
                    style={styles.logoutButton}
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
});
