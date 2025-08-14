
'use server';
/**
 * @fileOverview An AI agent for extracting prescription details and finding pharmacies.
 *
 * - extractAndFindPrescription - A function that handles prescription extraction and pharmacy lookup.
 * - ExtractAndFindPrescriptionInput - The input type for the function.
 * - ExtractAndFindPrescriptionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PharmacySchema = z.object({
  name: z.string().describe('The name of the pharmacy.'),
  address: z.string().describe('The address of the pharmacy.'),
  distance: z.string().describe('The distance to the pharmacy, e.g., "0.5 mi".'),
  inStock: z.boolean().describe('Whether the medication is in stock at this pharmacy.'),
});

const ExtractAndFindPrescriptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a prescription label, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractAndFindPrescriptionInput = z.infer<typeof ExtractAndFindPrescriptionInputSchema>;

const ExtractAndFindPrescriptionOutputSchema = z.object({
  prescription: z.object({
    medicineName: z.string().describe('The name of the medicine.'),
    dosage: z.string().describe('The dosage of the medicine, e.g., "10mg".'),
    frequency: z.string().describe('How often to take the medicine, e.g., "Once a day".'),
    notes: z.string().optional().describe('Any additional notes or instructions.'),
  }),
  pharmacies: z.array(PharmacySchema).describe("A list of 3-5 nearby pharmacies and the medication's stock status."),
});
export type ExtractAndFindPrescriptionOutput = z.infer<typeof ExtractAndFindPrescriptionOutputSchema>;


export async function extractAndFindPrescription(input: ExtractAndFindPrescriptionInput): Promise<ExtractAndFindPrescriptionOutput> {
  return extractAndFindPrescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractAndFindPrescriptionPrompt',
  input: {schema: ExtractAndFindPrescriptionInputSchema},
  output: {schema: ExtractAndFindPrescriptionOutputSchema},
  prompt: `You are an expert pharmacy technician AI. Your tasks are to:
1.  Analyze the provided image of a prescription label.
2.  Extract the medicine name, dosage, frequency, and any important notes.
3.  Based on the extracted medicine, generate a list of 3-5 fictional nearby Ghanaian pharmacies (e.g., Ernest Chemists, Danpong Pharmacy). For each pharmacy, provide its name, a realistic address in Accra, distance, and a boolean indicating if the medication is in stock. Make the stock status vary between pharmacies.

Image to analyze: {{media url=photoDataUri}}`,
});

const extractAndFindPrescriptionFlow = ai.defineFlow(
  {
    name: 'extractAndFindPrescriptionFlow',
    inputSchema: ExtractAndFindPrescriptionInputSchema,
    outputSchema: ExtractAndFindPrescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
