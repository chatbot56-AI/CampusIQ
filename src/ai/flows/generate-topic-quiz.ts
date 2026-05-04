'use server';
/**
 * @fileOverview A Genkit flow that generates a multiple-choice quiz for a given topic.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateTopicQuizInputSchema = z.object({
  topicId: z.string().optional(),
  topicName: z.string(),
  syllabusContent: z.string().describe('The content to generate questions from.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  history: z.array(z.string()).optional().describe('IDs or texts of previous questions to avoid repetition.'),
});
export type GenerateTopicQuizInput = z.infer<typeof GenerateTopicQuizInputSchema>;

const QuizQuestionSchema = z.object({
  type: z.literal('mcq'),
  question: z.string().describe('The question text.'),
  options: z.array(z.string()).length(4).describe('Exactly 4 distinct answer options.'),
  correctAnswer: z.string().describe('The text of the correct option.'),
  explanation: z.string().describe('A brief explanation of why the answer is correct.'),
});

const GenerateTopicQuizOutputSchema = z.object({
  quizTitle: z.string(),
  questions: z.array(QuizQuestionSchema).min(5).max(10),
});
export type GenerateTopicQuizOutput = z.infer<typeof GenerateTopicQuizOutputSchema>;

export async function generateTopicQuiz(input: GenerateTopicQuizInput): Promise<{ data?: GenerateTopicQuizOutput; error?: string }> {
  try {
    const data = await generateTopicQuizFlow(input);
    return { data };
  } catch (error: any) {
    const msg = error.message || 'Failed to generate quiz';
    if (msg.toLowerCase().includes('quota') || msg.includes('429')) {
      return { error: 'The AI service is currently busy. Please retry in 30 seconds.' };
    }
    return { error: msg };
  }
}

const quizPrompt = ai.definePrompt({
  name: 'generateTopicQuizPrompt',
  input: { schema: GenerateTopicQuizInputSchema },
  output: { schema: GenerateTopicQuizOutputSchema },
  prompt: `Generate a multiple-choice quiz for the topic: {{topicName}}.
Syllabus Context: {{{syllabusContent}}}
Difficulty: {{difficulty}}

Rules for Generation:
1. Provide ONLY Multiple Choice Questions (type: 'mcq').
2. Each question MUST have exactly 4 options.
3. Ensure the correct answer is one of the 4 options.
4. Provide a clear, educational explanation for each answer.
5. Do not repeat questions similar to those in the history: {{#if history}}{{{history}}}{{else}}None{{/if}}.

Format: Return a JSON object with a quizTitle and an array of 5 to 10 questions.`,
});

const generateTopicQuizFlow = ai.defineFlow(
  {
    name: 'generateTopicQuizFlow',
    inputSchema: GenerateTopicQuizInputSchema,
    outputSchema: GenerateTopicQuizOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const { output } = await quizPrompt(input);
        if (!output) throw new Error('AI returned empty output');
        return output;
      } catch (error: any) {
        attempts++;
        const msg = error.message?.toLowerCase() || '';
        const isRetryable = msg.includes('429') || msg.includes('503') || msg.includes('quota') || msg.includes('schema validation');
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
