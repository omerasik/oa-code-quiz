/**
 * =============================================================================
 * SUPABASE CLIENT - Database Verbinding
 * =============================================================================
 * 
 * Dit bestand configureert de verbinding met Supabase (Backend-as-a-Service).
 * Supabase biedt: Authentication, PostgreSQL Database, en File Storage.
 * 
 * BELANGRIJKE CONCEPTEN:
 * - supabaseUrl: De URL van jouw Supabase project
 * - supabaseAnonKey: Publieke API key (veilig voor client-side gebruik)
 * - AsyncStorage: Lokale opslag voor session persistence (gebruiker blijft ingelogd)
 * 
 * ENVIRONMENT VARIABLES:
 * Deze worden geladen uit .env bestand via Expo's process.env
 * - EXPO_PUBLIC_SUPABASE_URL
 * - EXPO_PUBLIC_SUPABASE_ANON_KEY
 * 
 * MOGELIJKE EXAMENVRAGEN:
 * - Waarom gebruik je AsyncStorage voor auth? (Antwoord: Session persistence - gebruiker blijft ingelogd na app restart)
 * - Wat is het verschil tussen anonKey en serviceKey? (Antwoord: anonKey is publiek en respecteert RLS, serviceKey bypassed RLS)
 * - Wat doet autoRefreshToken? (Antwoord: Vernieuwt automatisch de JWT token voor de sessie verloopt)
 */
import 'react-native-url-polyfill/auto'; // Polyfill voor URL API in React Native
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Haal Supabase credentials uit environment variables
// Het ! teken zegt tegen TypeScript: "Deze waarde is zeker niet undefined"
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

// Maak en exporteer de Supabase client
// Deze client wordt overal in de app gebruikt voor database operaties
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        // Gebruik AsyncStorage voor het opslaan van de sessie
        // Dit zorgt ervoor dat de gebruiker ingelogd blijft na het sluiten van de app
        storage: AsyncStorage,
        
        // Vernieuw automatisch de JWT token voordat deze verloopt
        // Voorkomt dat gebruikers uitgelogd worden tijdens het gebruik
        autoRefreshToken: true,
        
        // Bewaar de sessie lokaal
        // Bij app start wordt de sessie automatisch hersteld
        persistSession: true,
        
        // Niet proberen om URL te detecteren voor OAuth callbacks
        // We gebruiken email/password auth, geen OAuth
        detectSessionInUrl: false,
    },
});
