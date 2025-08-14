
'use server';
/**
 * @fileOverview A support chatbot AI agent for the PharmaLink app.
 *
 * - supportChat - A function that handles the conversational chat.
 * - SupportChatInput - The input type for the function.
 * - SupportChatOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getUpcomingAppointments, getPrescriptions } from '@/lib/firestore';
import { Unsubscribe } from 'firebase/firestore';

const ChatMessageSchema = z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
});

const SupportChatInputSchema = z.object({
  userId: z.string().describe("The user's unique ID."),
  history: z.array(ChatMessageSchema).describe("The conversation history."),
  message: z.string().describe("The user's latest message."),
});
export type SupportChatInput = z.infer<typeof SupportChatInputSchema>;

const SupportChatOutputSchema = z.string().describe("The bot's response.");
export type SupportChatOutput = z.infer<typeof SupportChatOutputSchema>;


export async function supportChat(input: SupportChatInput): Promise<SupportChatOutput> {
    return supportChatFlow(input);
}

const AppointmentSchema = z.object({
    id: z.string(),
    title: z.string(),
    doctor: z.string(),
    time: z.string(),
    location: z.string(),
    type: z.string(),
    datetime: z.string(),
});

const PrescriptionSchema = z.object({
    id: z.string(),
    medicineName: z.string(),
    dosage: z.string(),
    frequency: z.string(),
});


const getAppointmentsTool = ai.defineTool(
    {
        name: 'getAppointmentsTool',
        description: 'Get a list of the user\'s upcoming appointments.',
        inputSchema: z.object({ userId: z.string() }),
        outputSchema: z.array(AppointmentSchema),
    },
    async ({ userId }) => {
        console.log(`TOOL: Fetching appointments for user: ${userId}`);
        return new Promise((resolve, reject) => {
            let unsubscribe: Unsubscribe | null = null;
            const timeout = setTimeout(() => {
                if (unsubscribe) unsubscribe();
                reject(new Error("Timeout fetching appointments."));
            }, 5000);
            
            unsubscribe = getUpcomingAppointments(userId, (appointments) => {
                if (unsubscribe) unsubscribe(); // We only need the data once for the tool
                clearTimeout(timeout);
                resolve(appointments);
            });
        });
    }
);

const getPrescriptionsTool = ai.defineTool(
    {
        name: 'getPrescriptionsTool',
        description: 'Get a list of the user\'s prescriptions.',
        inputSchema: z.object({ userId: z.string() }),
        outputSchema: z.array(PrescriptionSchema), 
    },
    async ({ userId }) => {
        console.log(`TOOL: Fetching prescriptions for user: ${userId}`);
        return new Promise((resolve, reject) => {
            let unsubscribe: Unsubscribe | null = null;
            const timeout = setTimeout(() => {
                if (unsubscribe) unsubscribe();
                reject(new Error("Timeout fetching prescriptions."));
            }, 5000);

            unsubscribe = getPrescriptions(userId, (prescriptions) => {
                if (unsubscribe) unsubscribe(); // We only need the data once for the tool
                clearTimeout(timeout);
                resolve(prescriptions);
            });
        });
    }
);


const prompt = `You are "PharmaBot", a friendly and helpful AI assistant for the PharmaLink app. Your goal is to answer user questions about how to use the app and provide information from their health record.

Keep your answers concise and easy to understand.

When the user asks a question about their personal health data (like appointments or prescriptions), you MUST use the provided tools to fetch the information. A secure user ID has already been provided to you. DO NOT ask the user for their ID or any other personal identifier.

When asked about appointments, you are looking for UPCOMING appointments.

Here are the app's main features you should be knowledgeable about:
- **Home:** Dashboard with upcoming appointments, medication schedule, health tips, and news.
- **Meds/Prescriptions:** Manage prescriptions, add new ones manually or by scanning, set reminders, and see pharmacy availability.
- **Records (Health Record):** View and manage allergies, conditions, immunizations, and vitals.
- **Visits (Appointments):** Track and schedule doctor's appointments.
- **Profile:** Edit personal details and access other features like Notifications and this Support page.
- **Scanning:** Use the camera to scan a prescription label, which the AI will analyze to extract details and find it in nearby pharmacies.
- **Directions:** Get turn-by-turn directions to a selected pharmacy.
- **Notifications:** Receive reminders for refills and dosages.

Based on the conversation history and the user's latest message, provide a helpful response.
`;

const supportChatFlow = ai.defineFlow(
  {
    name: 'supportChatFlow',
    inputSchema: SupportChatInputSchema,
    outputSchema: SupportChatOutputSchema,
  },
  async ({ userId, history, message }) => {
    const chatHistory = history.map(msg => ({
        role: msg.role,
        content: [{ text: msg.content }]
    }));

    try {
        const llmResponse = await ai.generate({
            model: 'googleai/gemini-2.0-flash',
            prompt: prompt,
            history: chatHistory,
            messages: [{ role: 'user', content: [{ text: message }] }],
            tools: [getAppointmentsTool, getPrescriptionsTool],
            toolConfig: {
                custom: (toolRequest) => {
                    if (toolRequest.name === 'getAppointmentsTool') {
                        return getAppointmentsTool({userId});
                    }
                    if (toolRequest.name === 'getPrescriptionsTool') {
                        return getPrescriptionsTool({userId});
                    }
                }
            }
        });

        return llmResponse.text;
    } catch (error) {
        console.error("AI support chat failed:", error);
        return "I'm sorry, I'm having trouble connecting to my brain right now. Please try your request again in a moment."
    }
  }
);
