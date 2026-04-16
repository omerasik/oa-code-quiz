# OA Code Quiz

A modern mobile programming quiz app built with Expo, React Native, and Supabase.

## Overview
- Role-based experience for students and teachers
- Interactive quizzes with timer, scoring, review mode, and badges
- Progress tracking, leaderboard, profile management, and teacher dashboard

## Stack
- Expo + React Native + TypeScript
- Expo Router
- TanStack Query
- Supabase Auth, Database, and Storage

## Getting Started
1. Clone the repository.
2. Install dependencies:
   `npm install`
3. Create a `.env` file:
   `EXPO_PUBLIC_SUPABASE_URL=your_project_url`
   `EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key`
4. Start the app:
   `npx expo start`
5. Open it in Expo Go or an emulator.

## Supabase Setup
- Keep the existing `subjects`, `quizzes`, `questions`, and `badges` tables.
- If you want clean demo-ready people data, use:
  - `supabase/reset_demo_people.sql`
- If you want curated realistic seed users, use:
  - `supabase/seed_curated_users.sql`

## Seeded Accounts
- Student: `noor.peeters@student.arteveldehs.be`
- Teacher: `lena.vermeersch@arteveldehs.be`
- Password for all seeded users: `Artevelde2026!`

## Main Features
- Email/password auth with automatic student or teacher role detection
- Subject-based quiz flow with multiple-choice and text answers
- Score persistence, leaderboard ranking, and review mode
- Teacher overview with searchable student results
- Avatar support, profile editing, badges, and notifications

## Project Structure
- `src/app`: routes and screens
- `src/components/design`: shared UI components
- `src/core`: auth, database, services, and feature hooks
- `supabase`: cleanup and seed SQL scripts

## Author
- Omer Asik
- LinkedIn: https://www.linkedin.com/in/omerasik/
- Website: https://github.com/omerasik
