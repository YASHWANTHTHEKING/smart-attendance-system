'use server';

/**
 * @fileOverview An AI agent for generating a student image from the student's name and class.
 *
 * - generateStudentImage - A function that handles the student image generation process.
 * - GenerateStudentImageInput - The input type for the generateStudentImage function.
 * - GenerateStudentImageOutput - The return type for the generateStudentImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudentImageInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  className: z.string().describe('The class the student is in.'),
});
export type GenerateStudentImageInput = z.infer<typeof GenerateStudentImageInputSchema>;

const GenerateStudentImageOutputSchema = z.object({
  studentImageDataUri: z
    .string()
    .describe(
      "A generated image of the student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateStudentImageOutput = z.infer<typeof GenerateStudentImageOutputSchema>;

export async function generateStudentImage(input: GenerateStudentImageInput): Promise<GenerateStudentImageOutput> {
  return generateStudentImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudentImagePrompt',
  input: {schema: GenerateStudentImageInputSchema},
  output: {schema: GenerateStudentImageOutputSchema},
  prompt: `Generate an image of a student named {{studentName}} in class {{className}}. The generated image will be used for a mock face recognition system, so ensure it looks like a real person. The image should be a square close-up of the student's face, with a neutral expression and good lighting.`,
});

const generateStudentImageFlow = ai.defineFlow(
  {
    name: 'generateStudentImageFlow',
    inputSchema: GenerateStudentImageInputSchema,
    outputSchema: GenerateStudentImageOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: prompt(input).prompt,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Failed to generate student image.');
    }

    return {studentImageDataUri: media.url};
  }
);
