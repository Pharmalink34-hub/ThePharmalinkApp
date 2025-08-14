
'use server';
/**
 * @fileOverview An AI agent for generating personalized health tips and news.
 *
 * - getHealthInsights - A function that returns a health tip and recent news.
 * - GetHealthInsightsInput - The input type for the function.
 * - GetHealthInsightsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getHealthRecords } from '@/lib/firestore';
import type { HealthRecords } from '@/app/(main)/health-record/page';
import { Unsubscribe } from 'firebase/firestore';

const NewsItemSchema = z.object({
  title: z.string().describe('The headline of the news article.'),
  summary: z.string().describe('A one-sentence summary of the news article.'),
  source: z.string().describe('The reputable source of the news, e.g., "Reuters Health", "Associated Press".'),
});

const GetHealthInsightsInputSchema = z.object({
  userId: z.string().describe("The user's unique ID to personalize insights."),
});
export type GetHealthInsightsInput = z.infer<typeof GetHealthInsightsInputSchema>;

const GetHealthInsightsOutputSchema = z.object({
  healthTip: z.string().describe('A concise, actionable health tip for the user. It should be personalized if health data is available.'),
  news: z.array(NewsItemSchema).describe('A list of 2-3 recent, fictional health news items.'),
});
export type GetHealthInsightsOutput = z.infer<typeof GetHealthInsightsOutputSchema>;


const UserHealthRecordSchema = z.object({
    allergies: z.array(z.string()).describe("A list of the user's known allergies."),
    conditions: z.array(z.string()).describe("A list of the user's diagnosed health conditions."),
}).describe("A summary of the user's health record.");


const getHealthRecordForAITool = ai.defineTool(
    {
        name: 'getHealthRecordForAITool',
        description: "Retrieves a user's health record summary (allergies and conditions) to generate personalized content.",
        inputSchema: z.object({ userId: z.string() }),
        outputSchema: UserHealthRecordSchema,
    },
    async ({ userId }): Promise<z.infer<typeof UserHealthRecordSchema>> => {
        console.log(`TOOL: Fetching health record for user: ${userId}`);
        
        return new Promise((resolve, reject) => {
            let unsubscribe: Unsubscribe | null = null;
            
            const timeout = setTimeout(() => {
                if (unsubscribe) {
                    unsubscribe();
                }
                console.warn("Timeout fetching health records for AI tool.");
                // Resolve with empty data on timeout to allow AI to proceed with generic advice
                resolve({ allergies: [], conditions: [] });
            }, 5000);

            unsubscribe = getHealthRecords(userId, (records: HealthRecords) => {
                if (unsubscribe) { // Ensure we only process the first batch of data
                   unsubscribe(); // Stop listening after we get the data
                   clearTimeout(timeout);
                   const summary = {
                       allergies: records.allergies.map(a => a.name),
                       conditions: records.conditions.map(c => c.name),
                   };
                   resolve(summary);
                }
            });
        });
    }
);


export async function getHealthInsights(input: GetHealthInsightsInput): Promise<GetHealthInsightsOutput> {
  return getHealthInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getHealthInsightsPrompt',
  input: {schema: GetHealthInsightsInputSchema},
  output: {schema: GetHealthInsightsOutputSchema},
  tools: [getHealthRecordForAITool],
  prompt: `You are a friendly and encouraging health assistant. Your task is to provide fresh and engaging content for a user's health app dashboard.

1.  **Generate a Personalized Health Tip:**
    - First, use the 'getHealthRecordForAITool' to check if the user has any allergies or health conditions.
    - If they do, generate a single, practical health tip that is relevant to one of their specific conditions or allergies. Make it helpful and empathetic.
    - If their health record is empty, or if the tool fails, generate a general, useful health tip (e.g., about hydration, sleep, or light exercise).
    - The tip should be different each time.

2.  **Generate Health News:** Create a list of 2 fictional but realistic-sounding recent health news headlines. For each, provide a one-sentence summary and cite a well-known, reputable news or health organization (e.g., "Reuters Health", "Mayo Clinic", "The New England Journal of Medicine", "Associated Press"). The topics should be general health and wellness and feel timely.

Provide the response in the requested JSON format.`,
});

const getHealthInsightsFlow = ai.defineFlow(
  {
    name: 'getHealthInsightsFlow',
    inputSchema: GetHealthInsightsInputSchema,
    outputSchema: GetHealthInsightsOutputSchema,
  },
  async (input) => {
    try {
        const {output} = await prompt(input);
        return output!;
    } catch (error: any) {
        console.error("AI Insight generation failed:", error);
        
        // Specific check for quota error
        if (error.message && error.message.includes('429 Too Many Requests')) {
            return {
                healthTip: "Our AI is resting. Please check back later for a personalized tip! In the meantime, remember that staying hydrated is key to good health.",
                news: [
                    {
                        title: "AI Features Temporarily Unavailable",
                        summary: "Due to high demand, our AI-powered insights are currently paused. We're working on it!",
                        source: "PharmaLink System"
                    }
                ]
            };
        }

        // Generic fallback for other errors
        return {
            healthTip: "Take a 5-minute walk every hour to improve circulation and boost your energy levels.",
            news: [
                {
                    title: "New Study Confirms Benefits of a Balanced Diet",
                    summary: "Researchers found that a diet rich in fruits, vegetables, and whole grains significantly improves long-term health outcomes.",
                    source: "HealthBeat News"
                },
                {
                    title: "The Importance of 'Micro-Workouts'",
                    summary: "Brief periods of exercise throughout the day can be just as effective as a single, longer session.",
                    source: "Modern Wellness Journal"
                }
            ]
        };
    }
  }
);
