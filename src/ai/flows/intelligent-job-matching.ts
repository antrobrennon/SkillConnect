'use server';

/**
 * @fileOverview Implements the intelligent job matching flow.
 *
 * - intelligentJobMatching - Matches learner profiles and certifications with recruiter job postings to suggest relevant opportunities.
 * - IntelligentJobMatchingInput - The input type for the intelligentJobMatching function.
 * - IntelligentJobMatchingOutput - The return type for the intelligentJobMatching function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const IntelligentJobMatchingInputSchema = z.object({
  learnerProfile: z.object({
    certificate_ids: z.array(z.string()).describe('Array of certificate IDs associated with the learner.'),
    email: z.string().email().describe('Learner email address.'),
    name: z.string().describe('Learner name.'),
  }).describe('Learner profile information including certificates and contact details.'),
  jobPost: z.object({
    jobTitle: z.string().describe('Title of the job posting.'),
    description: z.string().describe('Full description of the job requirements, qualifications, and responsibilities.'),
    requiredCourses: z.array(z.string()).describe('List of course titles that are required for the job.'),
  }).describe('Job posting details including required courses and a description.'),
});

export type IntelligentJobMatchingInput = z.infer<typeof IntelligentJobMatchingInputSchema>;

const IntelligentJobMatchingOutputSchema = z.object({
  isMatch: z.boolean().describe('Indicates whether the learner profile is a good match for the job posting.'),
  matchReason: z.string().describe('Explanation of why the learner profile matches or does not match the job posting, based on skills and course titles.'),
});

export type IntelligentJobMatchingOutput = z.infer<typeof IntelligentJobMatchingOutputSchema>;

export async function intelligentJobMatching(input: IntelligentJobMatchingInput): Promise<IntelligentJobMatchingOutput> {
  return intelligentJobMatchingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'intelligentJobMatchingPrompt',
  input: {schema: IntelligentJobMatchingInputSchema},
  output: {schema: IntelligentJobMatchingOutputSchema},
  prompt: `You are an AI-powered job matching assistant. Your task is to analyze a learner's profile and their certifications against a recruiter's job posting to determine if there is a good match.

Learner Profile:
Name: {{{learnerProfile.name}}}
Email: {{{learnerProfile.email}}}
Certificates: {{#each learnerProfile.certificate_ids}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Job Posting:
Title: {{{jobPost.jobTitle}}}
Description: {{{jobPost.description}}}
Required Courses: {{#each jobPost.requiredCourses}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Determine if the learner's profile and certifications align with the job posting's requirements, especially focusing on matching course titles and required skills as indicated in the description.

Output the isMatch boolean and provide a detailed matchReason explaining your decision.
`,
});

const intelligentJobMatchingFlow = ai.defineFlow(
  {
    name: 'intelligentJobMatchingFlow',
    inputSchema: IntelligentJobMatchingInputSchema,
    outputSchema: IntelligentJobMatchingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
