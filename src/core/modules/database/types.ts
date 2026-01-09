export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Profile {
    id: string;
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
    updated_at: string | null;
    total_score: number | null;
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

export interface Badge {
    id: number;
    name: string;
    description: string;
    icon: string;
    criteria?: any;
}

export interface UserBadge {
    id: number;
    user_id: string;
    badge_id: number;
    earned_at: string;
    badge?: Badge;
}
