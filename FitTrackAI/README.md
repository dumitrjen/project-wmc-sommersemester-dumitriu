# FitTrack AI - Mobile Fitness App

## Project Brief
FitTrack AI is a mobile fitness application built with React Native and Expo. It allows users to manage their training plans and workouts, and includes an optional AI function for workout suggestions. The app combines classic CRUD functionality with modern authentication.

## Features Implemented:

### Stopp 1: Projekt-Setup
- Initialized Expo project.
- Created core folder structure: `screens/`, `components/`, `services/`, `types/`, `navigation/`, `validators/`.
- Integrated React Navigation (`@react-navigation/native-stack`).
- Configured `App.js` as the entry point, moving away from Expo Router.
- Basic placeholder screens created.

### Stopp 2: Signup und Login UI
- Created Login and Signup screens with UI.
- Implemented form validation using `react-hook-form` and `zod`.

### Stopp 3: Authentifizierung funktional
- Integrated Firebase Authentication for email/password signup and login.
- Implemented logout functionality.
- Managed authentication state using `AuthContext` for conditional navigation.

### Stopp 4: OAuth2 einbauen
- Integrated Google OAuth2 login using `expo-auth-session` and Firebase.

### Stopp 5: Hauptbereich nach Login
- Ensured protected app areas are accessible only to authenticated users.
- Implemented authenticated navigation flow.

### Stopp 6: Create + Read für Trainingspläne
- Created `CreatePlanScreen` for adding new training plans to Firestore.
- Implemented `PlanListScreen` to display user-specific training plans with real-time updates.

### Stopp 7: Update + Delete für Trainingspläne
- Enhanced `PlanDetailScreen` to display plan details.
- Added functionality to update (edit) and delete training plans from Firestore.

### Stopp 8: Workouts innerhalb eines Plans
- Created `CreateWorkoutScreen` for adding new workouts associated with a training plan to Firestore.
- Updated `PlanDetailScreen` to list workouts for a given plan and allow deletion of individual workouts.

### Stopp 9: Authorization absichern
- Configured Firestore Security Rules to ensure users can only access their own `trainingPlans` and `workouts`. (These rules were provided for manual setup in Firebase Console).

### Stopp 10: LLM-Funktion integrieren
- Implemented `AICoachScreen` with UI for generating workout suggestions based on user input (goal, time, level).
- Integrated with Google's Gemini API (using a provided API key) for generating dynamic workout suggestions.

### Stopp 11: Feinschliff (UI Polish & Readiness)
- Improved UI/UX for `HomeScreen`, `LoginScreen`, `SignupScreen`, and `SplashScreen`.
- Created this `README.md`.

## Tech Stack
- **Frontend:** React Native with Expo
- **Navigation:** React Navigation
- **Form Management:** React Hook Form
- **Validation:** Zod
- **Backend/Authentication/Database:** Firebase (Authentication, Firestore)
- **LLM Integration:** Google Gemini API

## Getting Started

### Prerequisites
- Node.js and npm/yarn installed.
- Expo CLI installed globally (`npm install -g expo-cli`).
- A Firebase project set up with Authentication (Email/Password, Google Sign-In) and Firestore enabled.
- Your Firebase configuration details (apiKey, authDomain, projectId, etc.) updated in `FitTrackAI/services/firebaseConfig.js`.
- Your Google OAuth Client IDs (Web, iOS, Android) configured in Firebase and `FitTrackAI/services/firebaseConfig.js`.
- Your Gemini API Key updated in `FitTrackAI/services/llmService.js` (for actual LLM calls).

### Installation
1.  Clone the repository (or ensure you are in the `FitTrackAI` directory if you've been following along).
2.  Navigate into the `FitTrackAI` directory:
    ```bash
    cd FitTrackAI
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```

### Running the App (Mobile)
1.  Start the Expo development server:
    ```bash
    npx expo start
    ```
2.  You can then:
    *   Scan the QR code with the **Expo Go app** on your iOS or Android device.
    *   Press `a` to run on an Android emulator.
    *   Press `i` to run on an iOS simulator (macOS only).

### Firestore Security Rules
Ensure the following rules are applied in your Firebase Console -> Firestore Database -> Rules tab for proper authorization:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, create, update, delete: if request.auth != null && request.auth.uid == userId;
    }

    match /trainingPlans/{planId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }

    match /workouts/{workoutId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

## Potential Next Steps / Extensions
- Implement actual Exercise management within Workouts.
- Add progress tracking charts.
- Implement notifications.
- User profile editing.
- Dark mode support.
- Implement tests.
- **Further Web Debugging:** If web support is critical, investigate Expo's web build configuration more deeply, potentially trying different SDK versions or Babel configurations.