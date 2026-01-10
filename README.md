# PGM Quiz App

Dit is de individuele opdracht voor **PGM-6 React Native**. Een interactieve quiz applicatie waar studenten hun kennis over verschillende PGM vakken kunnen testen.



## Test Credentials (Supabase)
# OA Quiz App

This is a mobile quiz application developed for the PGM-6 React Native course. The app allows students to test their knowledge on various subjects through interactive quizzes, while also providing teachers with tools to track student progress.


## Test Credentials

You can use the following account to test the application as a **Student**:

*   **Email:** `student@student.arteveldehs.be`
*   **Password:** `123456789`

## How to Run

1.  **Clone the Repository:**
    Download the project files to your local machine.

2.  **Install Dependencies:**
    Open a terminal in the project folder and run:
    `npm install`

3.  **Start the App:**
    Run the following command to start the development server:
    `npx expo start`

    You can now scan the QR code with the Expo Go app on your phone, or press `a` for Android Emulator / `i` for iOS Simulator.

## Features

### Core Functionality
*   **Authentication:** Secure login and registration flows. During registration, users can upload an avatar, select their birth date, and are automatically assigned a role (Student or Teacher) based on their email domain.
*   **Quiz Engine:** A complete quiz interface with a countdown timer. It supports both multiple-choice and open-ended text questions.
*   **Progress Tracking:** The home screen displays the user's total score and progress percentage for each subject.
*   **Leaderboard:** A ranking system showing the top 10 students.
*   **Profile:** Users can manage their account settings, update their nickname, and change their password.

### Extra Features
*   **Teacher Dashboard:** A dedicated screen for teachers to view a list of all students. It includes a search bar to filter by name and shows detailed score breakdowns for each student.
*   **Review Mode:** After finishing a quiz, students can review their answers to see what they got wrong, facilitating better learning.
*   **Play Once Logic:** To ensure fair scoring, a quiz can only be taken for points once. Subsequent attempts automatically switch to review mode.
*   **Search Functionality:** Implemented real-time search on the leaderboard and student list to easily find specific users.
*   **Smart UI:** Used specific keyboard types (e.g., email address) and placeholder text to improve usability.
*   **Notifications:** Users can enable daily study reminders from the settings menu.

## Technical Details

The app is built using **React Native (Expo)** and **TypeScript**. For data management, I used **TanStack Query** for efficient fetching and caching. The backend is powered by **Supabase**, handling authentication, database, and file storage.

I implemented **Row Level Security (RLS)** in the database to ensure data privacy and security.

## Author

*   **Omer Asik**

