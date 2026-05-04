# Comprehensive File Summary

## 🤖 AI Layer (`src/ai/`)
- **`genkit.ts`**: Initializes Genkit with the Google AI plugin and configures the Gemini 2.5 Flash model.
- **`dev.ts`**: The entry point for the Genkit Developer UI.
- **`flows/`**:
    - **`generate-study-session-flow.ts`**: Generates deep-dive explanations and key points for a topic.
    - **`generate-topic-quiz.ts`**: Produces a variety of MCQs and True/False questions based on topic content.
    - **`generate-recall-activities.ts`**: Creates interactive flashcards and fill-in-the-blank items.
    - **`parse-syllabus-pdf.ts`**: Extracts structured JSON (Subjects/Units/Topics) from uploaded PDF documents.
    - **`get-personalized-recommendations.ts`**: Analyzes performance data to suggest specific revision activities.

## 🌐 Application Pages (`src/app/`)
- **`layout.tsx`**: Root layout that initializes Google Fonts and the `FirebaseClientProvider`.
- **`page.tsx`**: High-conversion landing page with hero sections and feature highlights.
- **`dashboard/page.tsx`**: The student's mission control, featuring real-time stats and active subject feeds.
- **`subjects/page.tsx`**: Main curriculum directory with synchronization capabilities.
- **`subjects/[subjectId]/page.tsx`**: Detailed breakdown of a subject's units and topics with enrollment logic.
- **`learn/[...path]/page.tsx`**: Multi-tab learning interface (Learn, Key Points, Recall, Quiz).
- **`quiz/[topic]/page.tsx`**: Interactive quiz runner with immediate feedback and mastery tracking.
- **`analytics/page.tsx`**: Performance visualization suite using Recharts for trend analysis and mastery heatmaps.
- **`settings/page.tsx`**: User profile management for academic preferences (Year, Branch, Semester).
- **`games/page.tsx`**: Dedicated hub for memory booster activities.
- **`(auth)/`**: Handles login and signup flows with Firebase Auth.

## 🔥 Firebase Service (`src/firebase/`)
- **`config.ts`**: Project-specific Firebase API keys and identifiers.
- **`index.ts`**: Barrel file for Firebase SDKs and custom hooks.
- **`provider.tsx`**: Context provider managing Auth state and service availability.
- **`non-blocking-updates.tsx`**: Standardized utilities for "fire-and-forget" Firestore writes.
- **`errors.ts` & `error-emitter.ts`**: Diagnostic system for capturing and surfacing permission errors.
- **`firestore/`**: Custom hooks (`useCollection`, `useDoc`) for real-time document and collection subscriptions.

## 🧱 Components (`src/components/`)
- **`app-sidebar.tsx`**: Global navigation sidebar with academic profile summaries.
- **`FirebaseErrorListener.tsx`**: Background component that intercepts database errors for developer debugging.
- **`ui/`**: Reusable ShadCN UI primitives (Buttons, Cards, Progress, Tabs, etc.).

## 🛠 Utilities (`src/lib/`)
- **`curriculum.ts`**: The static source of truth for the 2nd-year CSE syllabus.
- **`placeholder-images.ts`**: Utility for managing AI-hinted placeholder assets.
- **`utils.ts`**: Standard Tailwind class merging utility.
