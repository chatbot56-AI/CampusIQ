'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating interactive recall activities.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateRecallActivitiesInputSchema = z.object({
  topic: z.string().describe('The specific topic for which to generate recall activities.'),
  content: z.string().describe('The syllabus content related to the topic.'),
});
export type GenerateRecallActivitiesInput = z.infer<typeof GenerateRecallActivitiesInputSchema>;

const FlashcardSchema = z.object({
  type: z.literal('flashcard'),
  front: z.string().describe('The question or term on the front.'),
  back: z.string().describe('The answer or definition on the back.'),
});

const FillInTheBlankSchema = z.object({
  type: z.literal('fill_in_the_blank'),
  sentence: z.string().describe('The sentence with a blank. Use "__BLANK__".'),
  answer: z.string().describe('The correct word or phrase.'),
});

const RecallActivityOutputSchema = z.array(z.union([FlashcardSchema, FillInTheBlankSchema]));
export type GenerateRecallActivitiesOutput = z.infer<typeof RecallActivityOutputSchema>;

export async function generateRecallActivities(input: GenerateRecallActivitiesInput): Promise<{ data?: GenerateRecallActivitiesOutput; error?: string }> {
  try {
    const data = await generateRecallActivitiesFlow(input);
    return { data };
  } catch (error: any) {
    const msg = error.message || 'Failed to generate recall activities';
    if (msg.includes('429') || msg.includes('quota')) {
      return { error: 'AI activities are currently limited. Please retry in 30 seconds.' };
    }
    return { error: msg };
  }
}

const recallActivitiesPrompt = ai.definePrompt({
  name: 'recallActivitiesPrompt',
  input: { schema: GenerateRecallActivitiesInputSchema },
  output: { schema: RecallActivityOutputSchema },
  prompt: `You are an expert educator creating memory-boosting activities.
Topic: {{{topic}}}
Syllabus Content: {{{content}}}`,
});

const generateRecallActivitiesFlow = ai.defineFlow(
  {
    name: 'generateRecallActivitiesFlow',
    inputSchema: GenerateRecallActivitiesInputSchema,
    outputSchema: RecallActivityOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const { output } = await recallActivitiesPrompt(input);
        if (!output) throw new Error('Empty output');
        return output;
      } catch (error: any) {
        attempts++;
        const msg = error.message?.toLowerCase() || '';
        const isRetryable = msg.includes('503') || msg.includes('429') || msg.includes('quota') || msg.includes('schema validation');
        if (isRetryable && attempts < maxAttempts) {
          let delay = Math.pow(2, attempts) * 1000;
          await new Promise(r => setTimeout(r, Math.min(10000, delay)));
          continue;
        }
        throw new Error(error.message || 'Internal AI Error');
      }
    }
    throw new Error('Max retries exceeded');
  }
);
