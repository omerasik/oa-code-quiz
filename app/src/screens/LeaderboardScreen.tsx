import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, RefreshControl } from 'react-native';
import { theme } from '../style/theme';
import { supabase } from '../core/network/supabase/client';
import { Profile } from '../core/modules/database/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';

export default function LeaderboardScreen() {
    const { data: leaders, isLoading, refetch } = useQuery({
        queryKey: ['leaderboard'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('total_score', { ascending: false })
                .limit(10);

            if (error) throw error;
            return data as Profile[];
        },
    });

    const renderItem = ({ item, index }: { item: Profile; index: number }) => {
        let iconColor: string = theme.colors.textSecondary;
        let iconName = 'ribbon-outline';

        if (index === 0) {
            iconColor = '#FFD700'; // Gold
            iconName = 'trophy';
        } else if (index === 1) {
            iconColor = '#C0C0C0'; // Silver
            iconName = 'trophy';
        } else if (index === 2) {
            iconColor = '#CD7F32'; // Bronze
            iconName = 'trophy';
        }

        return (
            <View style={styles.card}>
                <View style={styles.rankContainer}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                    {index < 3 && <Ionicons name={iconName as any} size={16} color={iconColor} />}
                </View>

                <Image
                    source={{ uri: item.avatar_url || 'https://via.placeholder.com/50' }}
                    style={styles.avatar}
                />

                <View style={styles.info}>
                    <Text style={styles.name}>{item.full_name || item.username || 'Anoniem'}</Text>
                </View>

                <View style={styles.scoreContainer}>
                    <Text style={styles.score}>{item.total_score || 0}</Text>
                    <Text style={styles.pts}>pts</Text>
                </View>
            </View>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Leaderboard 🏆</Text>

            <FlatList
                data={leaders}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
                ListEmptyComponent={<Text style={styles.empty}>Nog geen scores beschikbaar.</Text>}
            />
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
    title: {
        ...theme.typography.h1,
        textAlign: 'center',
        marginVertical: theme.spacing.m,
        color: theme.colors.primary,
    },
    listContent: {
        padding: theme.spacing.l,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    rankContainer: {
        width: 30,
        alignItems: 'center',
        marginRight: theme.spacing.s,
    },
    rankText: {
        ...theme.typography.h3,
        color: theme.colors.textSecondary,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.border,
    },
    info: {
        flex: 1,
        marginLeft: theme.spacing.m,
    },
    name: {
        ...theme.typography.body,
        fontWeight: '600',
        color: theme.colors.text,
    },
    scoreContainer: {
        alignItems: 'flex-end',
    },
    score: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    pts: {
        ...theme.typography.caption,
    },
    empty: {
        textAlign: 'center',
        marginTop: theme.spacing.xl,
        color: theme.colors.textSecondary,
    },
});
