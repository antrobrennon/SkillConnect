'use server';

/**
 * @fileOverview A flow to generate a short, attention-grabbing summary of a job posting.
 *
 * - generateShortJobDescription - A function that generates a short job description.
 * - GenerateShortJobDescriptionInput - The input type for the generateShortJobDescription function.
 * - GenerateShortJobDescriptionOutput - The return type for the generateShortJobDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateShortJobDescriptionInputSchema = z.object({
  jobTitle: z.string().describe('The title of the job.'),
  companyName: z.string().describe('The name of the company.'),
  location: z.string().describe('The location of the job.'),
  description: z.string().describe('A detailed description of the job.'),
});
export type GenerateShortJobDescriptionInput = z.infer<
  typeof GenerateShortJobDescriptionInputSchema
>;

const GenerateShortJobDescriptionOutputSchema = z.object({
  shortDescription: z
    .string()
    .describe('A short, attention-grabbing summary of the job posting.'),
  progress: z
    .string()
    .describe('A short one-sentence summary of what has been generated.'),
});
export type GenerateShortJobDescriptionOutput = z.infer<
  typeof GenerateShortJobDescriptionOutputSchema
>;

export async function generateShortJobDescription(
  input: GenerateShortJobDescriptionInput
): Promise<GenerateShortJobDescriptionOutput> {
  return generateShortJobDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateShortJobDescriptionPrompt',
  input: {schema: GenerateShortJobDescriptionInputSchema},
  output: {schema: GenerateShortJobDescriptionOutputSchema},
  prompt: `You are an expert marketing copywriter specializing in creating short, attention-grabbing job descriptions.

  Based on the following job details, create a concise and compelling summary that will entice job seekers to learn more.

  Job Title: {{{jobTitle}}}
  Company: {{{companyName}}}
  Location: {{{location}}}
  Description: {{{description}}}
  
  The summary should be no more than 50 words.
`,
});

const generateShortJobDescriptionFlow = ai.defineFlow(
  {
    name: 'generateShortJobDescriptionFlow',
    inputSchema: GenerateShortJobDescriptionInputSchema,
    outputSchema: GenerateShortJobDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      ...output!,
      progress: `Generated a short job description for ${input.jobTitle} at ${input.companyName}.`,
    };
  }
);
