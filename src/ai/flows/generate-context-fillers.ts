'use server';
/**
 * @fileOverview A Genkit flow to generate interactive "Context Fillers" (Fill-in-the-Blanks) exercises.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateContextFillersInputSchema = z.object({
  topicName: z.string().describe('The specific topic for which to generate exercises.'),
  topicContent: z.string().describe('The syllabus content related to the topic.'),
});
export type GenerateContextFillersInput = z.infer<typeof GenerateContextFillersInputSchema>;

const ContextFillerExerciseSchema = z.object({
  id: z.string().describe('A unique identifier for this exercise (e.g. cf-1, cf-2).'),
  sentenceWithBlanks: z.string().describe('The sentence with key terms replaced by _____. Use exactly 5 underscores for each blank.'),
  correctAnswers: z.array(z.string()).describe('Array of acceptable correct answers for the blank.'),
  hint: z.string().describe('A helpful hint to guide the student towards the answer.'),
  explanation: z.string().describe('A brief explanation of why the answer is correct and its significance.'),
});

const GenerateContextFillersOutputSchema = z.object({
  activityName: z.literal('Context Fillers'),
  topic: z.string(),
  exercises: z.array(ContextFillerExerciseSchema).min(5).max(8),
});
export type GenerateContextFillersOutput = z.infer<typeof GenerateContextFillersOutputSchema>;

export async function generateContextFillers(
  input: GenerateContextFillersInput
): Promise<{ data?: GenerateContextFillersOutput; error?: string }> {
  try {
    const data = await generateContextFillersFlow(input);
    return { data };
  } catch (error: any) {
    const msg = error.message || 'Failed to generate context fillers';
    if (msg.toLowerCase().includes('quota') || msg.includes('429')) {
      return { error: 'The AI service is currently busy. Please retry in 30 seconds.' };
    }
    return { error: msg };
  }
}

const contextFillersPrompt = ai.definePrompt({
  name: 'generateContextFillersPrompt',
  input: { schema: GenerateContextFillersInputSchema },
  output: { schema: GenerateContextFillersOutputSchema },
  prompt: `### Role
You are an expert Educational Content Creator. Your task is to generate a "Context Fillers" (Fill-in-the-Blanks) activity based on the provided topic content.

### Objective
Create 5 to 8 high-quality sentences or short paragraphs where key technical terms, concepts, or keywords are removed and replaced with blanks (use exactly _____ — five underscores for each blank).

### Constraints
1. Difficulty: Target 2nd-year Computer Science students.
2. Context: The sentence must provide enough context for the student to reasonably deduce the answer.
3. Clarity: Avoid ambiguous blanks where multiple unrelated words could fit.
4. Each exercise must have a unique id (e.g. "cf-1", "cf-2", etc.).
5. correctAnswers should be an array of acceptable answers (include common abbreviations or alternate phrasings).
6. Provide a useful hint and a clear explanation for each exercise.
7. Data Format: Return strictly valid JSON matching the output schema.

### Input Data
Topic: {{{topicName}}}
Content: {{{topicContent}}}`,
});

const generateContextFillersFlow = ai.defineFlow(
  {
    name: 'generateContextFillersFlow',
    inputSchema: GenerateContextFillersInputSchema,
    outputSchema: GenerateContextFillersOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const { output } = await contextFillersPrompt(input);
        if (!output) throw new Error('AI returned empty output');
        return output;
      } catch (error: any) {
        attempts++;
        const msg = error.message?.toLowerCase() || '';
        const isRetryable =
          msg.includes('429') ||
          msg.includes('503') ||
          msg.includes('quota') ||
          msg.includes('schema validation');
        if (isRetryable && attempts < maxAttempts) {
          const delay = Math.min(10000, Math.pow(2, attempts) * 1000);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
        throw new Error(error.message || 'Internal AI Error');
      }
    }
    throw new Error('AI service limit reached.');
  }
);
