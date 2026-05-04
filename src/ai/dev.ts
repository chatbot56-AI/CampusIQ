import { config } from 'dotenv';
config();

import '@/ai/flows/generate-study-session-flow.ts';
import '@/ai/flows/generate-topic-quiz.ts';
import '@/ai/flows/generate-recall-activities.ts';
import '@/ai/flows/get-personalized-recommendations.ts';
import '@/ai/flows/parse-syllabus-pdf.ts';
import '@/ai/flows/generate-context-fillers.ts';
