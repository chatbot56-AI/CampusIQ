'use server';
/**
 * @fileOverview A Genkit flow to generate comprehensive study sessions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateStudySessionInputSchema = z.object({
  year: z.string(),
  branch: z.string(),
  semester: z.string(),
  subject: z.string(),
  topic: z.string(),
  syllabusContent: z.string().optional(),
});
export type GenerateStudySessionInput = z.infer<typeof GenerateStudySessionInputSchema>;

const GenerateStudySessionOutputSchema = z.object({
  explanation: z.string(),
  keyPoints: z.array(z.string()),
  definitions: z.array(z.object({ term: z.string(), definition: z.string() })),
  practiceQuestions: z.array(z.string()),
});
export type GenerateStudySessionOutput = z.infer<typeof GenerateStudySessionOutputSchema>;

/**
 * generateStudySession - Server Action to generate study content using AI.
 */
export async function generateStudySession(input: GenerateStudySessionInput): Promise<{ data?: GenerateStudySessionOutput; error?: string }> {
  try {
    const data = await generateStudySessionFlow(input);
    return { data };
  } catch (error: any) {
    const msg = error.message || 'Failed to generate study session';
    if (msg.toLowerCase().includes('quota') || msg.includes('429')) {
      return { error: 'The AI service is currently experiencing high demand. Please try again in a few moments.' };
    }
    return { error: msg };
  }
}

const prompt = ai.definePrompt({
  name: 'generateStudySessionPrompt',
  input: { schema: GenerateStudySessionInputSchema },
  output: { schema: GenerateStudySessionOutputSchema },
  prompt: `Create a comprehensive study session for:
Context: {{{year}}} {{{branch}}} {{{semester}}}
Subject: {{{subject}}}
Topic: {{{topic}}}
Content: {{#if syllabusContent}}{{{syllabusContent}}}{{else}}Standard academic knowledge.{{/if}}

Structure:
1. Clear, detailed explanation.
2. 5-7 Key points.
3. Important terms and their definitions.
4. 3 thought-provoking practice questions.`,
});

const generateStudySessionFlow = ai.defineFlow(
  {
    name: 'generateStudySessionFlow',
    inputSchema: GenerateStudySessionInputSchema,
    outputSchema: GenerateStudySessionOutputSchema,
  },
  async input => {
    let attempts = 0;
    const maxAttempts = 3; // Reduced to fit within 30s server action timeout
    while (attempts < maxAttempts) {
      try {
        const { output } = await prompt(input);
        if (!output) throw new Error('AI returned empty response.');
        return output;
      } catch (error: any) {
        attempts++;
        const msg = error.message?.toLowerCase() || '';
        const isRetryable = msg.includes('503') || msg.includes('429') || msg.includes('quota');
        if (isRetryable && attempts < maxAttempts) {
          let delay = Math.pow(2, attempts) * 1000;
          const retryMatch = msg.match(/retry in ([\d.]+)s/);
          if (retryMatch) {
            delay = (parseFloat(retryMatch[1]) * 1000) + 1000;
          }
          await new Promise(r => setTimeout(r, Math.min(10000, delay)));
          continue;
        }
        throw new Error(error.message || 'Internal AI Error');
      }
    }
    throw new Error('AI service limit reached.');
  }
);
