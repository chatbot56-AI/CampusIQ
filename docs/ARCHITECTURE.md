# Project Architecture: CampusIQ

CampusIQ is built using a modern full-stack architecture that prioritizes real-time interactivity, secure AI processing, and a seamless developer experience.

## 1. Tech Stack
- **Frontend**: Next.js 15 (App Router) + React 19.
- **Styling**: Tailwind CSS + ShadCN UI components.
- **Backend**: Firebase (Authentication & Firestore).
- **AI Layer**: Google Genkit + Gemini 2.5 Flash.
- **Data Visualization**: Recharts (integrated via ShadCN).

## 2. Core Data Flow
- **Curriculum Synchronization**: The application contains a "Source of Truth" in `src/lib/curriculum.ts`. Students can sync this data to the global `/subjects` Firestore collection.
- **Reactive Study Sessions**: 
    - Real-time listeners (`useDoc`, `useCollection`) connect the UI directly to Firestore.
    - When a user performs an action (e.g., enrolling in a subject or completing a quiz), the app performs a **Non-Blocking Mutation**.
    - The local cache updates immediately, and the UI reacts to the database change without a page refresh.
- **AI-Driven Personalization**:
    - Complex tasks like generating flashcards or quizzes are handled by **Genkit Flows** (Server Actions).
    - These flows process syllabus content and return structured JSON, which is then persisted to Firestore.

## 3. Security & Multi-tenancy
- **Path-Based Isolation**: All user-specific data (progress, stats, custom schedules) is nested under `/users/{userId}`.
- **Security Rules**: `firestore.rules` enforces that users can only read/write their own data, while the core curriculum is read-only for students but accessible for synchronization.
- **Contextual Debugging**: A custom `FirestorePermissionError` system surfaces detailed Security Rule denials to the developer overlay during development.

## 4. State Management
- **Firebase Provider**: The `FirebaseClientProvider` ensures that Firebase services and authentication state are available throughout the component tree.
- **Optimistic UI**: By using non-awaiting Firestore writes, the application maintains 60fps interactivity even on slower networks.
