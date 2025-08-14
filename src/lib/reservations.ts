
import type { ExtractAndFindPrescriptionOutput } from "@/ai/flows/extract-prescription-flow";

export type Reservation = {
    id: string;
    userId: string;
    prescription: ExtractAndFindPrescriptionOutput['prescription'];
    pharmacy: ExtractAndFindPrescriptionOutput['pharmacies'][0];
    expiresAt: Date;
    createdAt: Date;
    status: 'active' | 'expired' | 'completed';
};
