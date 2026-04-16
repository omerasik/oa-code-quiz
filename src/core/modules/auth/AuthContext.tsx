import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
    signOut: async () => undefined,
});

export const useAuth = () => useContext(AuthContext);

export const getRoleFromEmail = (email: string): UserRole => {
    if (email.endsWith('@student.arteveldehs.be')) return 'student';
    if (email.endsWith('@arteveldehs.be')) return 'docent';
    return 'student';
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<UserRole | null>(null);

    const fetchUserRole = async (userId: string, fallbackEmail?: string | null) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', userId)
                .maybeSingle();

            if (error) throw error;

            if (data?.role) {
                setRole(data.role);
                return;
            }
        } catch (_error) {
            // Fall back to metadata/email-derived role below.
        }

        setRole(getRoleFromEmail(fallbackEmail || ''));
    };

    useEffect(() => {
        let isMounted = true;

        const bootstrap = async () => {
            const { data } = await supabase.auth.getSession();
            if (!isMounted) return;

            setSession(data.session);
            if (data.session?.user) {
                await fetchUserRole(data.session.user.id, data.session.user.email);
            } else {
                setRole(null);
            }
            if (isMounted) {
                setLoading(false);
            }
        };

        bootstrap();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
            if (!isMounted) return;

            setSession(nextSession);
            if (nextSession?.user) {
                await fetchUserRole(nextSession.user.id, nextSession.user.email);
            } else {
                setRole(null);
            }
            if (isMounted) {
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const signOut = async () => {
        setLoading(true);
        await supabase.auth.signOut();
        setRole(null);
        setLoading(false);
    };

    const value = useMemo(
        () => ({
            session,
            user: session?.user ?? null,
            loading,
            role,
            isDocent: role === 'docent',
            signOut,
        }),
        [loading, role, session]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
