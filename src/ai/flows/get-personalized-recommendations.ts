'use server';
/**
 * @fileOverview This file implements a Genkit flow to provide personalized recommendations.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PerformanceDataItemSchema = z.object({
  topic: z.string(),
  subject: z.string(),
  score: z.number(),
  accuracy: z.number(),
  responseTimeAvg: z.number(),
  masteryScore: z.number(),
  mistakesCount: z.number(),
});

const GetPersonalizedRecommendationsInputSchema = z.object({
  performanceData: z.array(PerformanceDataItemSchema),
});
export type GetPersonalizedRecommendationsInput = z.infer<typeof GetPersonalizedRecommendationsInputSchema>;

const RecommendationItemSchema = z.object({
  topic: z.string(),
  suggestedActivityType: z.string(),
  reason: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
});

const GetPersonalizedRecommendationsOutputSchema = z.object({
  weakTopics: z.array(z.string()),
  recommendations: z.array(RecommendationItemSchema),
});
export type GetPersonalizedRecommendationsOutput = z.infer<typeof GetPersonalizedRecommendationsOutputSchema>;

export async function getPersonalizedRecommendations(input: GetPersonalizedRecommendationsInput): Promise<{ data?: GetPersonalizedRecommendationsOutput; error?: string }> {
  try {
    const data = await getPersonalizedRecommendationsFlow(input);
    return { data };
  } catch (error: any) {
    const msg = error.message || 'Failed to get recommendations';
    if (msg.includes('429') || msg.includes('quota')) {
      return { error: 'AI recommendations are temporarily unavailable. Try again in 30 seconds.' };
    }
    return { error: msg };
  }
}

const getRecommendationsPrompt = ai.definePrompt({
  name: 'getPersonalizedRecommendationsPrompt',
  input: { schema: GetPersonalizedRecommendationsInputSchema },
  output: { schema: GetPersonalizedRecommendationsOutputSchema },
  prompt: `Analyze performance and recommend activities:
{{#each performanceData}}
- Subject: {{this.subject}}, Topic: {{this.topic}}, Score: {{this.score}}%
{{/each}}`,
});

const getPersonalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'getPersonalizedRecommendationsFlow',
    inputSchema: GetPersonalizedRecommendationsInputSchema,
    outputSchema: GetPersonalizedRecommendationsOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const { output } = await getRecommendationsPrompt(input);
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
