/**
 * =============================================================================
 * BADGE SERVICE - Badge/Rozet Systeem
 * =============================================================================
 * 
 * Deze service beheert het automatisch toekennen van badges aan gebruikers
 * op basis van hun quiz prestaties. Wordt aangeroepen na het voltooien van een quiz.
 * 
 * SUPABASE TABELLEN:
 * - badges: Alle badge definities (id, name, description, icon)
 * - user_badges: Badges die gebruikers hebben verdiend (user_id, badge_id)
 * 
 * RLS POLICIES (Row Level Security):
 * - "Everyone can see badges" (SELECT): Iedereen kan de badge lijst bekijken
 * - "Authenticated users can earn badges" (INSERT): Ingelogde gebruikers kunnen badges verdienen
 * - "Iedereen kan eigen user_badges zien" (SELECT): Gebruikers kunnen hun eigen badges zien
 * 
 * MOGELIJKE EXAMENVRAGEN:
 * - Hoe werkt het badge systeem? Wanneer wordt een badge toegekend?
 * - Waarom gebruik je count met head: true? (Antwoord: Performance - alleen aantal, geen data)
 * - Hoe voorkom je duplicate badges? (Antwoord: Check of badge al bestaat voor insert)
 */
import { supabase } from '@core/network/supabase/client';

export const badgeService = {
    /**
     * Controleert en kent badges toe na het voltooien van een quiz.
     * Wordt aangeroepen vanuit de quiz result screen.
     * 
     * @param userId - De UUID van de gebruiker (komt van Supabase Auth)
     * @param quizId - De ID van de voltooide quiz
     * @param score - De behaalde score van de gebruiker
     * @param maxScore - De maximaal mogelijke score voor deze quiz
     * @param timeSpentSeconds - Tijd besteed aan de quiz in seconden
     * @returns Array met namen van nieuw verdiende badges (voor UI feedback)
     * 
     * BADGE CRITERIA:
     * 1. "Eerste Stap" - Eerste quiz voltooid
     * 2. "Volle 100%" - Perfecte score behaald
     * 3. "Quiz Master" - Totaal 300+ punten verzameld
     */
    checkAndAwardBadges: async (userId: string, quizId: number, score: number, maxScore: number, timeSpentSeconds: number) => {
        try {
            // Array om nieuw toegekende badges bij te houden (voor UI feedback)
            const awardedBadges: string[] = [];

            // ============ BADGE 1: "Eerste Stap" ============
            // Tel het aantal quiz attempts van deze gebruiker
            // count: 'exact' -> Geeft alleen het aantal terug, niet de data (beter voor performance)
            // head: true -> Alleen metadata, geen body (nog sneller)
            const { count } = await supabase
                .from('user_quiz_attempts')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', userId);

            // Als dit de eerste quiz is van de gebruiker, geef de badge
            if (count === 1) {
                await badgeService.awardBadge(userId, 'Eerste Stap', awardedBadges);
            }

            // ============ BADGE 2: "Volle 100%" ============
            // Controleer of de gebruiker een perfecte score heeft behaald
            if (score === maxScore && maxScore > 0) {
                await badgeService.awardBadge(userId, 'Volle 100%', awardedBadges);
            }

            // ============ BADGE 3: "Quiz Master" ============
            // Haal de totale score van de gebruiker op uit de profiles tabel
            const { data: profile } = await supabase
                .from('profiles')
                .select('total_score')
                .eq('id', userId)
                .single(); // We verwachten precies één resultaat

            // Als totale score 300 of meer is, geef de Quiz Master badge
            if (profile && (profile.total_score || 0) >= 300) {
                await badgeService.awardBadge(userId, 'Quiz Master', awardedBadges);
            }

            // Retourneer de lijst met nieuw verdiende badges
            return awardedBadges;

        } catch (e) {
            // Bij een fout, stil doorgaan - badge toekenning is niet kritiek
            // De quiz resultaten zijn belangrijker dan badges
            return [];
        }
    },

    /**
     * Kent een specifieke badge toe aan een gebruiker (als die nog niet bestaat).
     * Voorkomt duplicate badges door eerst te controleren.
     * 
     * @param userId - De UUID van de gebruiker
     * @param badgeName - De naam van de badge (uit de badges tabel)
     * @param awardedList - Referentie naar de lijst van nieuw toegekende badges
     * 
     * STAPPEN:
     * 1. Zoek de badge ID op basis van de naam
     * 2. Controleer of de gebruiker deze badge al heeft
     * 3. Zo niet, voeg toe aan user_badges tabel
     */
    awardBadge: async (userId: string, badgeName: string, awardedList: string[]) => {
        // Zoek de badge ID op basis van de naam in de badges tabel
        const { data: badge } = await supabase
            .from('badges')
            .select('id')
            .eq('name', badgeName)
            .single();

        // Als de badge niet bestaat in de database, stop hier
        if (!badge) return;

        // Controleer of de gebruiker deze badge al heeft
        // Dit voorkomt duplicate badges!
        const { count } = await supabase
            .from('user_badges')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('badge_id', badge.id);

        // Als de gebruiker deze badge nog niet heeft, voeg toe
        if (count === 0) {
            const { error } = await supabase
                .from('user_badges')
                .insert({ user_id: userId, badge_id: badge.id });

            // Bij succes, voeg de badge naam toe aan de lijst voor UI feedback
            if (!error) {
                awardedList.push(badgeName);
            }
        }
    }
};
