export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type UserRole = 'student' | 'docent';

export interface Profile {
    id: string;
    username: string | null;
    first_name: string | null;
    last_name: string | null;
    nickname: string | null;
    avatar_url: string | null;
    birth_date: string | null;
    updated_at: string | null;
    created_at: string | null;
    total_score: number | null;
    role: UserRole;
}

export interface Subject {
    id: number;
    name: string;
    description: string | null;
    image_url: string | null;
    created_at: string;
}

export interface Quiz {
    id: number;
    subject_id: number;
    title: string;
    difficulty: 'Basic' | 'Intermediate' | 'Advanced';
    description: string | null;
    created_at: string;
}

export interface Question {
    id: number;
    quiz_id: number;
    question_text: string;
    image_url: string | null;
    type: 'multiple_choice' | 'input';
    correct_answer: string;
    options: string[] | null;
    time_limit_seconds: number;
    created_at: string;
}

export interface UserQuizAttempt {
    id: number;
    user_id: string;
    quiz_id: number;
    score: number;
    max_score: number;
    is_completed: boolean;
    created_at: string;
}

export interface UserQuestionAnswer {
    id: number;
    user_id: string;
    question_id: number;
    quiz_id: number;
    selected_answer: string;
    is_correct: boolean;
    time_taken_seconds: number | null;
    created_at: string;
}

export interface Badge {
    id: number;
    name: string;
    description: string;
    icon: string;
    criteria?: any;
    created_at?: string;
}

export interface UserBadge {
    id: number;
    user_id: string;
    badge_id: number;
    earned_at: string;
    badge?: Badge;
}

