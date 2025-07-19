'use server';

/**
 * @fileOverview An AI agent for recognizing one or more students from a captured image against a class roster.
 *
 * - recognizeStudent - A function that handles the student recognition process.
 * - RecognizeStudentInput - The input type for the recognizeStudent function.
 * - RecognizeStudentOutput - The return type for the recognizeStudent function.
 */

import { ai } from '@/ai/genkit';
import type { Student } from '@/lib/types';
import { z } from 'genkit';

const StudentSchema = z.object({
  id: z.string(),
  name: z.string(),
  rollNumber: z.string(),
  classPeriodId: z.string(),
  photoDataUrl: z.string(),
});

const RecognizeStudentInputSchema = z.object({
  capturedImageDataUri: z
    .string()
    .describe(
      "A photo of one or more students captured from the camera, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  students: z.array(StudentSchema).describe("The list of students in the class to compare against."),
});
export type RecognizeStudentInput = z.infer<typeof RecognizeStudentInputSchema>;

const RecognizeStudentOutputSchema = z.object({
  studentIds: z.array(z.string()).describe('The IDs of all recognized students in the image.'),
});
export type RecognizeStudentOutput = z.infer<typeof RecognizeStudentOutputSchema>;

export async function recognizeStudent(input: RecognizeStudentInput): Promise<RecognizeStudentOutput> {
  return recognizeStudentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recognizeStudentPrompt',
  input: { schema: RecognizeStudentInputSchema },
  output: { schema: RecognizeStudentOutputSchema },
  prompt: `You are a highly accurate face recognition system. Your task is to identify all students from a newly captured photo by comparing it against a list of enrolled students' photos.

Analyze the captured image provided in the prompt.
{{media url=capturedImageDataUri}}

Now, compare it against the following enrolled students:
{{#each students}}
- Student ID: {{this.id}}
- Name: {{this.name}}
- Enrolled Photo: {{media url=this.photoDataUrl}}
---
{{/each}}

Based on your comparison, determine which enrolled students are in the captured image. Respond with a list of all corresponding Student IDs. If there are no confident matches, or if the captured image does not contain any clear faces, return an empty list for studentIds.`,
});

const recognizeStudentFlow = ai.defineFlow(
  {
    name: 'recognizeStudentFlow',
    inputSchema: RecognizeStudentInputSchema,
    outputSchema: RecognizeStudentOutputSchema,
  },
  async (input) => {
    if (input.students.length === 0) {
      return { studentIds: [] };
    }
    const { output } = await prompt(input);
    return output!;
  }
);
