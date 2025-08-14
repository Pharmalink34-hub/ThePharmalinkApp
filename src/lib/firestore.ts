

import { collection, doc, getDocs, addDoc, deleteDoc, query, orderBy, setDoc, getDoc, where, Timestamp, onSnapshot, Unsubscribe, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { HealthRecordCategory, HealthRecords, RecordItem } from "@/app/(main)/health-record/page";
import type { Reservation } from "@/lib/reservations";
import type { ExtractAndFindPrescriptionOutput } from "@/ai/flows/extract-prescription-flow";

// --- User Data Structure ---

const initialHealthRecords: HealthRecords = {
    allergies: [],
    conditions: [],
    immunizations: [],
    vitals: [],
};


// --- Health Records ---

export function getHealthRecords(userId: string, callback: (records: HealthRecords) => void): Unsubscribe {
    if (!db) throw new Error("Firestore is not initialized.");
    
    const categories: HealthRecordCategory[] = ["allergies", "conditions", "immunizations", "vitals"];
    const records: HealthRecords = { ...initialHealthRecords };
    let initialLoads = categories.length;

    const combinedCallback = () => {
        // This ensures the callback is only fired after all initial data is loaded,
        // and then for every subsequent update.
        if (initialLoads <= 0) {
            callback({...records});
        }
    };
    
    const unsubscribes = categories.map(category => {
        const q = query(collection(db, `users/${userId}/${category}`), orderBy("name"));
        return onSnapshot(q, (snapshot) => {
            records[category] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any;
            if (initialLoads > 0) {
                initialLoads--;
            }
            combinedCallback();
        }, (error) => {
            console.error(`Error fetching ${category}:`, error);
            if (initialLoads > 0) {
                initialLoads--;
            }
            combinedCallback();
        });
    });

    return () => unsubscribes.forEach(unsub => unsub());
}


export async function addHealthRecord(userId: string, category: HealthRecordCategory, item: Omit<RecordItem, 'id'>) {
    if (!db) throw new Error("Firestore is not initialized.");
    const collectionRef = collection(db, `users/${userId}/${category}`);
    await addDoc(collectionRef, item);
}

export async function deleteHealthRecord(userId: string, category: HealthRecordCategory, itemId: string) {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, `users/${userId}/${category}`, itemId);
    await deleteDoc(docRef);
}


// --- Appointments ---

export function getAppointments(userId: string, callback: (appointments: any[]) => void): Unsubscribe {
    if (!db) throw new Error("Firestore is not initialized.");
    const q = query(collection(db, `users/${userId}/appointments`));
    
    return onSnapshot(q, (snapshot) => {
        const allAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
        callback(allAppointments);
    }, (error) => {
        console.error("Error fetching appointments:", error);
        callback([]); // Return empty array on error
    });
}

export function getUpcomingAppointments(userId: string, callback: (appointments: any[]) => void): Unsubscribe {
     if (!db) throw new Error("Firestore is not initialized.");
    const q = query(collection(db, `users/${userId}/appointments`));
    
    return onSnapshot(q, (snapshot) => {
        const allAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
        
        const now = new Date();
        now.setHours(0, 0, 0, 0); 

        const upcomingAppointments = allAppointments.filter(appt => {
            if (!appt.datetime) return false;
            try {
                const apptDate = new Date(appt.datetime);
                return apptDate >= now;
            } catch (e) {
                return false;
            }
        });
        callback(upcomingAppointments);
    }, (error) => {
        console.error("Error fetching upcoming appointments:", error);
        callback([]);
    });
}


export async function addAppointment(userId: string, appointment: Omit<any, 'id'>) {
    if (!db) throw new Error("Firestore is not initialized.");
    const collectionRef = collection(db, `users/${userId}/appointments`);
    await addDoc(collectionRef, appointment);
}

export async function deleteAppointment(userId: string, appointmentId: string) {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, `users/${userId}/appointments`, appointmentId);
    await deleteDoc(docRef);
}


// --- Prescriptions ---

export function getPrescriptions(userId: string, callback: (prescriptions: any[]) => void): Unsubscribe {
    if (!db) throw new Error("Firestore is not initialized.");
    const q = query(collection(db, `users/${userId}/prescriptions`));
    
    return onSnapshot(q, (snapshot) => {
        const prescriptions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(prescriptions);
    }, (error) => {
        console.error("Error fetching prescriptions:", error);
        callback([]);
    });
}

export async function addPrescription(userId: string, prescription: Omit<any, 'id'>) {
    if (!db) throw new Error("Firestore is not initialized.");
    const collectionRef = collection(db, `users/${userId}/prescriptions`);
    await addDoc(collectionRef, prescription);
}

export async function updatePrescription(userId: string, prescriptionId: string, prescription: Omit<any, 'id'>) {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, `users/${userId}/prescriptions`, prescriptionId);
    await updateDoc(docRef, prescription);
}

export async function deletePrescription(userId: string, prescriptionId: string) {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, `users/${userId}/prescriptions`, prescriptionId);
    await deleteDoc(docRef);
}

// --- Contacts ---

export function getContacts(userId: string, callback: (contacts: any[]) => void): Unsubscribe {
    if (!db) throw new Error("Firestore is not initialized.");
    const q = query(collection(db, `users/${userId}/contacts`));
    
    return onSnapshot(q, (snapshot) => {
        const contacts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(contacts);
    }, (error) => {
        console.error("Error fetching contacts:", error);
        callback([]);
    });
}

export async function addContact(userId: string, contact: Omit<any, 'id'>) {
    if (!db) throw new Error("Firestore is not initialized.");
    const collectionRef = collection(db, `users/${userId}/contacts`);
    await addDoc(collectionRef, contact);
}

export async function deleteContact(userId: string, contactId: string) {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, `users/${userId}/contacts`, contactId);
    await deleteDoc(docRef);
}


// --- Reservations ---

export async function addReservation(userId: string, data: {
    prescription: ExtractAndFindPrescriptionOutput['prescription'];
    pharmacy: ExtractAndFindPrescriptionOutput['pharmacies'][0];
}): Promise<string> {
    if (!db) throw new Error("Firestore is not initialized.");
    
    const createdAt = Timestamp.now();
    const expiresAt = new Timestamp(createdAt.seconds + 24 * 60 * 60, createdAt.nanoseconds); // 24 hours from now

    const newReservation = {
        userId,
        ...data,
        createdAt,
        expiresAt,
        status: 'active',
    };

    const docRef = await addDoc(collection(db, 'reservations'), newReservation);
    return docRef.id;
}


export async function getReservation(reservationId: string): Promise<Reservation | null> {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = doc(db, 'reservations', reservationId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        return null;
    }
    const data = docSnap.data();
    // Convert Firestore Timestamps to JS Dates
    return {
        id: docSnap.id,
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate(),
        expiresAt: (data.expiresAt as Timestamp).toDate(),
    } as Reservation;
}

export function getAllReservations(userId: string, callback: (reservations: Reservation[]) => void): Unsubscribe {
    if (!db) throw new Error("Firestore is not initialized.");
    
    const q = query(
        collection(db, 'reservations'), 
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
    );
    
    return onSnapshot(q, (snapshot) => {
        const reservations = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: (data.createdAt as Timestamp).toDate(),
                expiresAt: (data.expiresAt as Timestamp).toDate(),
            } as Reservation;
        });
        callback(reservations);
    }, (error) => {
        console.error("Error fetching reservations:", error);
    });
}
