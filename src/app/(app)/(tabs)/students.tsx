import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@core/network/supabase/client';
import { useAuth } from '@core/modules/auth/AuthContext';
import { Profile, Subject } from '@core/modules/database/types';
import Input from '@design/Input';
import RemoteImage from '@design/RemoteImage';
import StateView from '@design/StateView';
import { theme } from '@style/theme';

type StudentWithScores = Profile & {
    subjectScores: Record<string, number>;
};

const fetchSubjects = async () => {
    const { data, error } = await supabase.from('subjects').select('id, name').order('id');
    if (error) throw error;
    return data as Subject[];
};

const fetchStudentsWithScores = async () => {
    const [{ data: students, error: studentsError }, { data: attempts, error: attemptsError }, { data: subjects, error: subjectsError }] =
        await Promise.all([
            supabase.from('profiles').select('*').eq('role', 'student').order('first_name'),
            supabase.from('user_quiz_attempts').select('user_id, score, quiz:quizzes(subject_id)').eq('is_completed', true),
            supabase.from('subjects').select('id, name'),
        ]);

    if (studentsError) throw studentsError;
    if (attemptsError) throw attemptsError;
    if (subjectsError) throw subjectsError;

    const subjectMap = (subjects || []).reduce<Record<number, string>>((acc, subject: any) => {
        acc[subject.id] = subject.name;
        return acc;
    }, {});

    const studentScores = (attempts || []).reduce<Record<string, Record<string, number>>>((acc, attempt: any) => {
        const subjectName = subjectMap[attempt.quiz?.subject_id] || 'Onbekend';
        if (!acc[attempt.user_id]) acc[attempt.user_id] = {};
        acc[attempt.user_id][subjectName] = (acc[attempt.user_id][subjectName] || 0) + (attempt.score || 0);
        return acc;
    }, {});

    return (students || []).map((student: Profile) => ({
        ...student,
        subjectScores: studentScores[student.id] || {},
    })) as StudentWithScores[];
};

export default function StudentsScreen() {
    const { isDocent } = useAuth();
    const [search, setSearch] = useState('');

    const subjectsQuery = useQuery({
        queryKey: ['subjects'],
        queryFn: fetchSubjects,
        enabled: isDocent,
    });

    const studentsQuery = useQuery({
        queryKey: ['studentsWithScores'],
        queryFn: fetchStudentsWithScores,
        enabled: isDocent,
    });

    const filteredStudents = useMemo(() => {
        const students = studentsQuery.data || [];
        if (!search.trim()) return students;

        return students.filter((student) => {
            const fullName = `${student.first_name || ''} ${student.last_name || ''}`.trim().toLowerCase();
            const nickname = (student.nickname || '').toLowerCase();
            const term = search.trim().toLowerCase();
            return fullName.includes(term) || nickname.includes(term);
        });
    }, [search, studentsQuery.data]);

    if (!isDocent) {
        return (
            <StateView
                title="Geen toegang"
                message="Deze pagina is enkel beschikbaar voor docenten."
                icon="lock-closed-outline"
            />
        );
    }

    if (subjectsQuery.isLoading || studentsQuery.isLoading) {
        return <StateView title="Studenten laden" message="We bouwen het score-overzicht op." loading />;
    }

    if (subjectsQuery.error || studentsQuery.error) {
        return (
            <StateView
                title="Overzicht niet beschikbaar"
                message="De studentresultaten konden niet geladen worden."
                actionLabel="Opnieuw proberen"
                onAction={() => {
                    subjectsQuery.refetch();
                    studentsQuery.refetch();
                }}
            />
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <FlatList
                data={filteredStudents}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <View>
                        <View style={styles.hero}>
                            <Text style={styles.eyebrow}>Docentendashboard</Text>
                            <Text style={styles.title}>Studentresultaten</Text>
                            <Text style={styles.subtitle}>{studentsQuery.data?.length || 0} studenten in overzicht</Text>
                        </View>
                        <Input
                            label="Zoek student"
                            placeholder="Naam of nickname"
                            value={search}
                            onChangeText={setSearch}
                            containerStyle={styles.searchInput}
                        />
                    </View>
                }
                renderItem={({ item }) => {
                    const displayName = item.nickname || `${item.first_name || ''} ${item.last_name || ''}`.trim() || 'Onbekend';

                    return (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <RemoteImage uri={item.avatar_url} label={displayName} size={52} fallbackIcon="person-outline" />
                                <View style={styles.nameBlock}>
                                    <Text style={styles.name}>{displayName}</Text>
                                    <Text style={styles.emailish}>{item.first_name || ''} {item.last_name || ''}</Text>
                                </View>
                                <View style={styles.totalBox}>
                                    <Text style={styles.totalValue}>{item.total_score || 0}</Text>
                                    <Text style={styles.totalLabel}>totaal</Text>
                                </View>
                            </View>

                            <View style={styles.scoreGrid}>
                                {subjectsQuery.data?.map((subject) => {
                                    const score = item.subjectScores[subject.name] || 0;
                                    return (
                                        <View key={subject.id} style={styles.scoreTile}>
                                            <Text style={styles.scoreTileLabel} numberOfLines={1}>
                                                {subject.name}
                                            </Text>
                                            <Text style={[styles.scoreTileValue, score > 0 && styles.scoreTileValueActive]}>{score} pts</Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    );
                }}
                ListEmptyComponent={
                    <StateView
                        title={search ? 'Geen match gevonden' : 'Nog geen studenten'}
                        message={search ? 'Pas je zoekterm aan om meer resultaten te zien.' : 'Nieuwe studenten verschijnen hier zodra ze registreren.'}
                        icon="people-outline"
                    />
                }
                showsVerticalScrollIndicator={false}
            />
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
        paddingBottom: theme.spacing.xxxl,
    },
    hero: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
        marginBottom: theme.spacing.m,
        ...theme.shadows.card,
    },
    eyebrow: {
        ...theme.typography.overline,
        marginBottom: theme.spacing.s,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: 4,
    },
    subtitle: {
        ...theme.typography.body,
    },
    searchInput: {
        marginBottom: theme.spacing.m,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadows.card,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    nameBlock: {
        flex: 1,
        marginLeft: theme.spacing.m,
    },
    name: {
        ...theme.typography.bodyStrong,
        marginBottom: 2,
    },
    emailish: {
        ...theme.typography.caption,
    },
    totalBox: {
        backgroundColor: theme.colors.primarySoft,
        borderRadius: theme.borderRadius.l,
        paddingHorizontal: 12,
        paddingVertical: 10,
        alignItems: 'center',
    },
    totalValue: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    totalLabel: {
        ...theme.typography.caption,
        color: theme.colors.primary,
    },
    scoreGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.s,
    },
    scoreTile: {
        width: '48%',
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.s,
    },
    scoreTileLabel: {
        ...theme.typography.caption,
        marginBottom: 4,
    },
    scoreTileValue: {
        ...theme.typography.bodyStrong,
        color: theme.colors.textMuted,
    },
    scoreTileValueActive: {
        color: theme.colors.primary,
    },
});
