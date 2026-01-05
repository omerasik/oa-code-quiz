import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from 'react-native';
import { theme } from '../style/theme';
import { useAuth } from '../core/modules/auth/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubjects } from '../core/modules/subjects/useSubjects';
import Card from '../components/design/Card';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }: any) {
    const { user } = useAuth();
    const { data: subjects, isLoading, error } = useSubjects();

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={{ color: theme.colors.error }}>Fout bij laden vakken.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hallo, {user?.user_metadata?.full_name?.split(' ')[0] || 'Student'}!</Text>
                    <Text style={styles.subtitle}>Klaar om te leren?</Text>
                </View>
                <Image
                    source={{ uri: user?.user_metadata?.avatar_url || 'https://via.placeholder.com/50' }}
                    style={styles.avatar}
                />
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Jouw Vakken</Text>

                <FlatList
                    data={subjects}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <Card
                            title={item.name}
                            subtitle={item.description || 'Geen beschrijving'}
                            imageUrl={item.image_url}
                            icon="school"
                            onPress={() => navigation.navigate('SubjectDetail', { subjectId: item.id, subjectName: item.name })}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: theme.spacing.l,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greeting: {
        ...theme.typography.h1,
        fontSize: 28,
        color: theme.colors.text,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.border,
    },
    content: {
        flex: 1,
        paddingHorizontal: theme.spacing.l,
        paddingTop: theme.spacing.s,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    listContent: {
        paddingBottom: theme.spacing.l,
    },
});
