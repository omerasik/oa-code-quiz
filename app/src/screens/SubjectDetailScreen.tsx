import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { theme } from '../style/theme';
import { useQuizzes } from '../core/modules/quiz/useQuizzes';
import Card from '../components/design/Card';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function SubjectDetailScreen({ route, navigation }: any) {
    const { subjectId, subjectName } = route.params;
    const { data: quizzes, isLoading, error } = useQuizzes(subjectId);

    React.useLayoutEffect(() => {
        navigation.setOptions({ title: subjectName });
    }, [navigation, subjectName]);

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
                <Text style={{ color: theme.colors.error }}>Fout bij laden quizzen.</Text>
            </View>
        );
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'Basic': return theme.colors.success;
            case 'Intermediate': return theme.colors.warning;
            case 'Advanced': return theme.colors.error;
            default: return theme.colors.textSecondary;
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <View style={styles.content}>
                <Text style={styles.title}>{subjectName}</Text>
                <Text style={styles.subtitle}>Kies een quiz om te starten</Text>

                <FlatList
                    data={quizzes}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <Card
                            title={item.title}
                            subtitle={item.description || item.difficulty}
                            icon="help-circle-outline"
                            onPress={() => {
                                navigation.navigate('Quiz', { quizId: item.id, quizTitle: item.title });
                            }}
                        />
                    )}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>Geen quizzen gevonden voor dit vak.</Text>
                    }
                    contentContainerStyle={styles.listContent}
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
    content: {
        flex: 1,
        padding: theme.spacing.l,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
        color: theme.colors.primary,
    },
    subtitle: {
        ...theme.typography.body,
        marginBottom: theme.spacing.l,
        color: theme.colors.textSecondary,
    },
    emptyText: {
        ...theme.typography.body,
        textAlign: 'center',
        marginTop: theme.spacing.xl,
        color: theme.colors.textSecondary,
    },
    listContent: {
        paddingBottom: theme.spacing.l,
    },
});
