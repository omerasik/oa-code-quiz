import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@core/network/supabase/client';
import { UserRole } from '@core/modules/database/types';

type AuthContextType = {
    session: Session | null;
    user: User | null;
    loading: boolean;
    role: UserRole | null;
    isDocent: boolean;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    role: null,
    isDocent: false,
    signOut: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const getRoleFromEmail = (email: string): UserRole => {
    if (email.endsWith('@student.arteveldehs.be')) {
        return 'student';
    } else if (email.endsWith('@arteveldehs.be')) {
        return 'docent';
    }

    return 'student';
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<UserRole | null>(null);

    const fetchUserRole = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', userId)
                .single();

            if (error) throw error;
            setRole(data?.role || 'student');
        } catch (error) {
            setRole('student');
        }
    };

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session?.user) {
                fetchUserRole(session.user.id);
            }
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session);
                if (session?.user) {
                    fetchUserRole(session.user.id);
                } else {
                    setRole(null);
                }
                setLoading(false);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const signOut = async () => {
        setLoading(true);
        await supabase.auth.signOut();
        setRole(null);
        setLoading(false);
    };

    const value = {
        session,
        user: session?.user ?? null,
        loading,
        role,
        isDocent: role === 'docent',
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
