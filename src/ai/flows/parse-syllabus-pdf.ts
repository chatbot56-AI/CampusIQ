'use server';
/**
 * @fileOverview A Genkit flow that analyzes a PDF syllabus.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SubjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  academicYear: z.string(),
  academicBranch: z.string(),
  academicSemester: z.string(),
});

const UnitSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  name: z.string(),
  description: z.string(),
  order: z.number(),
});

const TopicSchema = z.object({
  id: z.string(),
  unitId: z.string(),
  subjectId: z.string(),
  name: z.string(),
  description: z.string(),
  content: z.string(),
  order: z.number(),
});

const SyllabusOutputSchema = z.object({
  subjects: z.array(SubjectSchema),
  units: z.array(UnitSchema),
  topics: z.array(TopicSchema),
});

export type SyllabusOutput = z.infer<typeof SyllabusOutputSchema>;

const ParseSyllabusPdfInputSchema = z.object({
  pdfDataUri: z.string(),
});
export type ParseSyllabusPdfInput = z.infer<typeof ParseSyllabusPdfInputSchema>;

const syllabusPrompt = ai.definePrompt({
  name: 'parseSyllabusPrompt',
  input: { schema: ParseSyllabusPdfInputSchema },
  output: { schema: SyllabusOutputSchema },
  prompt: `Analyze syllabus PDF and extract structured data: {{media url=pdfDataUri}}`,
});

export async function parseSyllabusPdf(input: ParseSyllabusPdfInput): Promise<SyllabusOutput> {
  try {
    return await parseSyllabusPdfFlow(input);
  } catch (error: any) {
    const msg = error.message || 'Failed to parse syllabus';
    if (msg.includes('429') || msg.includes('quota')) {
      throw new Error('The syllabus analyzer is busy. Please retry in 30 seconds.');
    }
    throw new Error(msg);
  }
}

const parseSyllabusPdfFlow = ai.defineFlow(
  {
    name: 'parseSyllabusPdfFlow',
    inputSchema: ParseSyllabusPdfInputSchema,
    outputSchema: SyllabusOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        const { output } = await syllabusPrompt(input);
        if (!output) throw new Error('Empty output');
        return output;
      } catch (error: any) {
        attempts++;
        const msg = error.message?.toLowerCase() || '';
        const isRetryable = msg.includes('503') || msg.includes('429') || msg.includes('quota') || msg.includes('schema validation');
        if (isRetryable && attempts < maxAttempts) {
          let delay = Math.pow(2, attempts) * 1000;
          const retryMatch = msg.match(/retry in ([\d.]+)s/);
          if (retryMatch) delay = (parseFloat(retryMatch[1]) * 1000) + 1000;
          await new Promise(r => setTimeout(r, Math.min(20000, delay)));
          continue;
        }
        throw error;
      }
    }
    throw new Error('Max retries exceeded');
  }
);