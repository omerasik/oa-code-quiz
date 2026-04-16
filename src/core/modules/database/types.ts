/**
 * =============================================================================
 * DATABASE TYPES - TypeScript Type Definities voor Supabase Tabellen
 * =============================================================================
 * 
 * Dit bestand definieert TypeScript interfaces die overeenkomen met de
 * Supabase database tabellen. Dit zorgt voor type safety in de hele app.
 * 
 * VOORDELEN VAN TYPE DEFINITIES:
 * - Autocomplete in VS Code
 * - Compile-time error checking
 * - Documentatie van de database structuur
 * 
 * SUPABASE TABELLEN OVERZICHT:
 * - profiles: Gebruikersprofielen (gekoppeld aan auth.users)
 * - subjects: Vakken/onderwerpen
 * - quizzes: Quizzen per vak
 * - questions: Vragen per quiz
 * - user_quiz_attempts: Quiz pogingen van gebruikers
 * - user_question_answers: Antwoorden per vraag
 * - badges: Badge definities
 * - user_badges: Verdiende badges per gebruiker
 * 
 * MOGELIJKE EXAMENVRAGEN:
 * - Waarom gebruik je TypeScript interfaces? (Antwoord: Type safety, autocomplete, documentatie)
 * - Hoe verhoudt deze interface zich tot de database tabel? (Antwoord: 1-op-1 mapping van kolommen)
 */

// JSON type voor flexibele data (zoals badge criteria)
export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

/**
 * Gebruikersrol type
 * Bepaalt toegang tot bepaalde functies (bijv. Students pagina alleen voor docenten)
 */
export type UserRole = 'student' | 'docent';

/**
 * PROFILES TABEL
 * Bevat gebruikersinformatie, gekoppeld aan Supabase Auth via id (UUID)
 * 
 * RLS Policies:
 * - "Everyone can view all profiles" (SELECT) - Voor leaderboard
 * - "Users can insert their own profile" (INSERT) - Bij registratie
 * - "Users can update own profile" (UPDATE) - Profiel bewerken
 */
export interface Profile {
    id: string;                    // UUID van auth.users
    username: string | null;       // Optionele gebruikersnaam
    first_name: string | null;     // Voornaam
    last_name: string | null;      // Achternaam
    nickname: string | null;       // Weergavenaam
    avatar_url: string | null;     // URL naar avatar in Supabase Storage
    birth_date: string | null;     // Geboortedatum
    updated_at: string | null;     // Laatste update timestamp
    created_at: string | null;     // Registratie timestamp
    total_score: number | null;    // Totale score over alle quizzen
    role: UserRole;                // 'student' of 'docent'
}

/**
 * SUBJECTS TABEL
 * Vakken/onderwerpen waaronder quizzen zijn gegroepeerd
 * 
 * RLS Policy:
 * - "Subjects are viewable by everyone" (SELECT)
 */
export interface Subject {
    id: number;
    name: string;                  // Naam van het vak (bijv. "React Native")
    description: string | null;    // Beschrijving van het vak
    image_url: string | null;      // Afbeelding voor het vak
    created_at: string;
}

/**
 * QUIZZES TABEL
 * Quizzen die horen bij een bepaald vak
 * 
 * RLS Policy:
 * - "Quizzes are viewable by everyone" (SELECT)
 */
export interface Quiz {
    id: number;
    subject_id: number;            // Foreign key naar subjects tabel
    title: string;                 // Titel van de quiz
    difficulty: 'Basic' | 'Intermediate' | 'Advanced'; // Moeilijkheidsgraad
    description: string | null;
    created_at: string;
}

/**
 * QUESTIONS TABEL
 * Vragen die horen bij een quiz
 * Ondersteunt meerkeuze en open vragen
 * 
 * RLS Policy:
 * - "Questions are viewable by everyone" (SELECT)
 */
export interface Question {
    id: number;
    quiz_id: number;               // Foreign key naar quizzes tabel
    question_text: string;         // De vraag zelf
    image_url: string | null;      // Optionele afbeelding bij de vraag
    type: 'multiple_choice' | 'input'; // Type vraag
    correct_answer: string;        // Het juiste antwoord
    options: string[] | null;      // Antwoordopties (alleen voor multiple_choice)
    time_limit_seconds: number;    // Tijd limiet per vraag
    created_at: string;
}

/**
 * USER_QUIZ_ATTEMPTS TABEL
 * Houdt bij welke quizzen een gebruiker heeft gemaakt en de scores
 * 
 * RLS Policies:
 * - "Everyone can view all quiz attempts" (SELECT) - Voor leaderboard
 * - "Users can insert their own attempts" (INSERT) - Bij quiz voltooiing
 * - "Users can update their own attempts" (UPDATE)
 * - "Users can view their own attempts" (SELECT)
 */
export interface UserQuizAttempt {
    id: number;
    user_id: string;               // UUID van de gebruiker
    quiz_id: number;               // Foreign key naar quizzes
    score: number;                 // Behaalde score
    max_score: number;             // Maximale mogelijke score
    is_completed: boolean;         // Of de quiz is afgerond
    created_at: string;
}

/**
 * USER_QUESTION_ANSWERS TABEL
 * Slaat elk antwoord op dat een gebruiker geeft
 * Gebruikt voor de review functie
 * 
 * RLS Policies:
 * - "Docents can view all answers" (SELECT) - Docenten kunnen alles zien
 * - "Users can insert own answers" (INSERT)
 * - "Users can view own answers" (SELECT)
 */
export interface UserQuestionAnswer {
    id: number;
    user_id: string;
    question_id: number;           // Foreign key naar questions
    quiz_id: number;               // Foreign key naar quizzes
    selected_answer: string;       // Het gegeven antwoord
    is_correct: boolean;           // Of het antwoord correct was
    time_taken_seconds: number | null; // Tijd besteed aan de vraag
    created_at: string;
}

/**
 * BADGES TABEL
 * Definities van alle beschikbare badges
 * 
 * RLS Policy:
 * - "Everyone can see badges" (SELECT)
 */
export interface Badge {
    id: number;
    name: string;                  // Badge naam (bijv. "Quiz Master")
    description: string;           // Beschrijving hoe je de badge verdient
    icon: string;                  // Emoji of icon
    criteria?: any;                // Optionele criteria in JSON formaat
    created_at?: string;
}

/**
 * USER_BADGES TABEL
 * Koppeltabel tussen users en badges
 * 
 * RLS Policies:
 * - "Authenticated users can earn badges" (INSERT)
 * - "Iedereen kan eigen user_badges zien" (SELECT)
 */
export interface UserBadge {
    id: number;
    user_id: string;               // UUID van de gebruiker
    badge_id: number;              // Foreign key naar badges
    earned_at: string;             // Wanneer de badge is verdiend
    badge?: Badge;                 // Joined badge data (optioneel)
}

