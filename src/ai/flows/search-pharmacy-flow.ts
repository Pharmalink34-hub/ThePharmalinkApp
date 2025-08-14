
'use server';
/**
 * @fileOverview An AI agent for searching for pharmacies or medicine availability.
 *
 * - searchPharmacyOrMedicine - A function that handles the search process.
 * - SearchPharmacyOrMedicineInput - The input type for the function.
 * - SearchPharmacyOrMedicineOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PharmacySearchResultSchema = z.object({
  name: z.string().describe('The name of the pharmacy.'),
  address: z.string().describe('The address of the pharmacy.'),
  distance: z.string().describe('The distance to the pharmacy, e.g., "0.5 mi".'),
  hasMedicine: z.boolean().describe('Whether the searched medicine is in stock. If search query was not a medicine, this is always true.'),
});

const SearchPharmacyOrMedicineInputSchema = z.object({
  query: z.string().describe('The user\'s search query. This could be a medicine name, a pharmacy name, or a location.'),
});
export type SearchPharmacyOrMedicineInput = z.infer<typeof SearchPharmacyOrMedicineInputSchema>;

const SearchPharmacyOrMedicineOutputSchema = z.object({
  searchQuery: z.string().describe('The original search query.'),
  results: z.array(PharmacySearchResultSchema).describe('A list of up to 5 matching pharmacies.'),
});
export type SearchPharmacyOrMedicineOutput = z.infer<typeof SearchPharmacyOrMedicineOutputSchema>;

export async function searchPharmacyOrMedicine(input: SearchPharmacyOrMedicineInput): Promise<SearchPharmacyOrMedicineOutput> {
  return searchPharmacyOrMedicineFlow(input);
}


const findNearbyPharmaciesTool = ai.defineTool(
    {
        name: 'findNearbyPharmaciesTool',
        description: 'Finds nearby pharmacies based on a search query. The query can be a pharmacy name, location, or a specific medicine to check for availability.',
        inputSchema: SearchPharmacyOrMedicineInputSchema,
        outputSchema: z.array(PharmacySearchResultSchema),
    },
    async ({ query }) => {
        // In a real application, this would call Google Places API to find pharmacies
        // and then potentially check an inventory API for the medicine stock.
        // For now, we return mock data with Ghanaian pharmacies.
        console.log(`TOOL: Getting mock pharmacies for query: ${query}`);
        const allPharmacies = [
            { name: "Ernest Chemists", address: "Oxford Street, Osu, Accra", distance: "1.2 km", hasMedicine: true },
            { name: "Danpong Pharmacy", address: "Spintex Rd, Accra", distance: "3.5 km", hasMedicine: false },
            { name: "Kina-Pharma", address: "High Street, Accra Central", distance: "2.8 km", hasMedicine: true },
            { name: "Medimart Pharmacy", address: "A&C Mall, East Legon, Accra", distance: "5.1 km", hasMedicine: true },
            { name: "Allied Pharmacy", address: "Dansoman High Street, Accra", distance: "6.0 km", hasMedicine: false },
            { name: "Bloom Pharmacy", address: "Jubilee House Rd, Accra", distance: "4.5 km", hasMedicine: true },
        ];
        
        // Simulate checking for a specific medicine like 'Lisinopril' or 'Metformin'
        if (query.toLowerCase().includes('lisinopril') || query.toLowerCase().includes('metformin')) {
            // Return a mix of stock statuses for a medicine search
            return allPharmacies.map(p => ({...p, hasMedicine: Math.random() > 0.3}));
        }
        
        // Simulate searching for a pharmacy name
        const filtered = allPharmacies.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
        if (filtered.length > 0) {
            return filtered.map(p => ({...p, hasMedicine: true}));
        }

        // Default fallback: return a few pharmacies, assuming query was a location or generic term
        return allPharmacies.slice(0,3).map(p => ({...p, hasMedicine: true}));
    }
);

const searchPharmacyOrMedicineFlow = ai.defineFlow(
  {
    name: 'searchPharmacyOrMedicineFlow',
    inputSchema: SearchPharmacyOrMedicineInputSchema,
    outputSchema: SearchPharmacyOrMedicineOutputSchema,
  },
  async (input) => {
    // This flow is now a simple wrapper around the tool, avoiding the LLM call.
    const pharmacyResults = await findNearbyPharmaciesTool(input);
    return {
      searchQuery: input.query,
      results: pharmacyResults,
    };
  }
);
