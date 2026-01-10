import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../core/network/supabase/client';
import { theme } from '../../../style/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../core/modules/auth/AuthContext';
import { Profile, Subject } from '../../../core/modules/database/types';
import Input from '../../../components/design/Input';
import { Ionicons } from '@expo/vector-icons';

type StudentWithScores = Profile & {
    subjectScores: Record<string, number>;
};

const fetchSubjects = async () => {
    const { data, error } = await supabase
        .from('subjects')
        .select('id, name')
        .order('id');
    if (error) throw error;
    return data as Subject[];
};

const fetchStudentsWithScores = async () => {
    const { data: students, error: studentsError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student')
        .order('first_name');

    if (studentsError) throw studentsError;

    const { data: attempts, error: attemptsError } = await supabase
        .from('user_quiz_attempts')
        .select(`
            user_id,
            score,
            quiz:quizzes(subject_id)
        `)
        .eq('is_completed', true);

    if (attemptsError) throw attemptsError;

    const { data: subjects } = await supabase
        .from('subjects')
        .select('id, name');

    const subjectMap: Record<number, string> = {};
    subjects?.forEach((s: any) => {
        subjectMap[s.id] = s.name;
    });

    const studentScores: Record<string, Record<string, number>> = {};
    attempts?.forEach((attempt: any) => {
        const userId = attempt.user_id;
        const subjectId = attempt.quiz?.subject_id;
        const subjectName = subjectMap[subjectId] || 'Onbekend';

        if (!studentScores[userId]) {
            studentScores[userId] = {};
        }
        studentScores[userId][subjectName] = (studentScores[userId][subjectName] || 0) + attempt.score;
    });

    const result: StudentWithScores[] = (students || []).map((student: Profile) => ({
        ...student,
        subjectScores: studentScores[student.id] || {},
    }));

    return result;
};

export default function StudentsScreen() {
    const { isDocent } = useAuth();
    const [search, setSearch] = useState('');

    const { data: subjects } = useQuery({
        queryKey: ['subjects'],
        queryFn: fetchSubjects,
        enabled: isDocent,
    });

    const { data: students, isLoading, error } = useQuery({
        queryKey: ['studentsWithScores'],
        queryFn: fetchStudentsWithScores,
        enabled: isDocent,
    });

    const displayedStudents = students?.filter(student => {
        const fullName = `${student.first_name || ''} ${student.last_name || ''}`;
        return fullName.toLowerCase().includes(search.toLowerCase());
    }) || [];

    if (!isDocent) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.center}>
                    <Text style={styles.icon}>🔒</Text>
                    <Text style={styles.title}>Geen Toegang</Text>
                    <Text style={styles.subtitle}>
                        Deze pagina is alleen beschikbaar voor docenten.
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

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
                <Text>Er is een fout opgetreden</Text>
            </View>
        );
    }

    const renderStudent = ({ item }: { item: StudentWithScores }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                {item.avatar_url ? (
                    <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                            {((item.first_name || '') + ' ' + (item.last_name || '')).trim().charAt(0).toUpperCase() || 'S'}
                        </Text>
                    </View>
                )}
                <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>
                        {((item.first_name || '') + ' ' + (item.last_name || '')).trim() || 'Onbekend'}
                    </Text>
                </View>
                <View style={styles.totalScoreBox}>
                    <Text style={styles.totalScoreValue}>{item.total_score || 0}</Text>
                    <Text style={styles.totalScoreLabel}>totaal</Text>
                </View>
            </View>

            <View style={styles.scoresGrid}>
                {subjects?.map((subject) => {
                    const score = item.subjectScores[subject.name] || 0;
                    return (
                        <View key={subject.id} style={styles.scoreItem}>
                            <Text style={styles.subjectName} numberOfLines={1}>{subject.name}</Text>
                            <Text style={[styles.scoreValue, score > 0 && styles.scoreValueActive]}>
                                {score} pts
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>📊 Studenten Resultaten</Text>
                <Text style={styles.headerSubtitle}>
                    {students?.length || 0} studenten
                </Text>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
                keyboardVerticalOffset={0}
            >
                <View style={styles.searchContainer}>
                    <Input
                        label=""
                        placeholder="Zoek student..."
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>

                <FlatList
                    data={displayedStudents}
                    keyExtractor={(item) => item.id}
                    renderItem={renderStudent}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="people" size={48} color={theme.colors.textSecondary} style={{ marginBottom: theme.spacing.m }} />
                            <Text style={styles.emptyText}>
                                {search ? 'Geen studenten gevonden met deze naam' : 'Nog geen studenten geregistreerd'}
                            </Text>
                        </View>
                    }
                />
            </KeyboardAvoidingView>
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
        padding: theme.spacing.xl,
    },
    header: {
        padding: theme.spacing.l,
        backgroundColor: theme.colors.primary,
    },
    headerTitle: {
        ...theme.typography.h1,
        color: '#ffffff',
        fontSize: 24,
    },
    headerSubtitle: {
        ...theme.typography.body,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: theme.spacing.xs,
    },
    searchContainer: {
        paddingHorizontal: theme.spacing.l,
        paddingTop: theme.spacing.m,
        backgroundColor: theme.colors.background,
    },
    listContent: {
        padding: theme.spacing.m,
    },
    card: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.l,
        marginBottom: theme.spacing.m,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.m,
        backgroundColor: theme.colors.card,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarPlaceholder: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    studentInfo: {
        flex: 1,
        marginLeft: theme.spacing.m,
    },
    studentName: {
        ...theme.typography.h3,
        fontSize: 16,
    },
    totalScoreBox: {
        backgroundColor: theme.colors.primary,
        borderRadius: theme.borderRadius.m,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        alignItems: 'center',
    },
    totalScoreValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#ffffff',
    },
    totalScoreLabel: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.8)',
    },
    scoresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: theme.spacing.m,
        backgroundColor: theme.colors.background,
        gap: theme.spacing.s,
    },
    scoreItem: {
        width: '48%', // 2 columns with gap
        backgroundColor: theme.colors.card,
        padding: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column', // Stack vertically
    },
    subjectName: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginBottom: 4,
        textAlign: 'center',
    },
    scoreValue: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.text,
    },
    scoreValueActive: {
        color: theme.colors.primary,
    },
    icon: {
        fontSize: 64,
        marginBottom: theme.spacing.m,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.s,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: theme.spacing.xl,
    },
    emptyText: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    },
});
