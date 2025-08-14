
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pill, MapPin, Clock, Camera, AlertTriangle, Loader2, Navigation } from "lucide-react";
import QRCode from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { Reservation } from "@/lib/reservations";
import { getReservation } from "@/lib/firestore";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";

export default function ReservationPage() {
    const { id } = useParams();
    const router = useRouter();
    const [reservation, setReservation] = useState<Reservation | null | undefined>(undefined);
    const [loading, setLoading] = useState(true);

    const fetchReservation = useCallback(async () => {
        if (typeof id !== "string") {
            setLoading(false);
            return;
        };
        setLoading(true);
        try {
            const foundReservation = await getReservation(id);
            setReservation(foundReservation);
        } catch (error) {
            console.error("Failed to fetch reservation:", error);
            setReservation(null);
        } finally {
            setLoading(false);
        }
    }, [id]);


    useEffect(() => {
        fetchReservation();
    }, [fetchReservation]);
    
    const handleGetDirections = () => {
        if (!reservation) return;
        const { pharmacy } = reservation;
        const encodedAddress = encodeURIComponent(pharmacy.address);
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
        window.open(url, '_blank');
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                     <Button variant="ghost" size="icon" disabled><ArrowLeft className="h-5 w-5" /></Button>
                     <div>
                        <Skeleton className="h-7 w-48 mb-2" />
                        <Skeleton className="h-4 w-64" />
                     </div>
                </div>
                <Card className="w-full max-w-md mx-auto">
                    <CardHeader><Skeleton className="h-8 w-3/4 mx-auto" /></CardHeader>
                    <CardContent className="flex flex-col items-center gap-4">
                        <Skeleton className="h-40 w-40 rounded-lg" />
                        <Skeleton className="h-6 w-full" />
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader><Skeleton className="h-7 w-40" /></CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!reservation) {
        return (
             <div className="flex flex-col items-center justify-center text-center py-10">
                <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
                <h1 className="text-2xl font-bold">Reservation Not Found</h1>
                <p className="text-muted-foreground">The reservation ID is invalid or has expired.</p>
                <Button onClick={() => router.push('/dashboard')} className="mt-4">
                    Back to Home
                </Button>
            </div>
        )
    }

    const qrCodeValue = JSON.stringify({
        reservationId: reservation.id,
        medication: reservation.prescription.medicineName,
        pharmacy: reservation.pharmacy.name,
    });
    
    const isExpired = new Date() > reservation.expiresAt;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.push('/reservations')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Your Reservation</h1>
                    <p className="text-muted-foreground">{isExpired ? 'This reservation has expired' : 'Show this at the pharmacy'}</p>
                </div>
            </div>

            <Card className="w-full max-w-md mx-auto">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Your Pickup QR Code</CardTitle>
                    <CardDescription>Pharmacist scans this code</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                   <div className="p-4 bg-white rounded-lg border">
                     <QRCode value={qrCodeValue} size={200} />
                   </div>
                   <Alert variant={isExpired ? "destructive" : "default"}>
                        <Clock className="h-4 w-4"/>
                        <AlertTitle>{isExpired ? 'Expired On' : 'Expires On'}</AlertTitle>
                        <AlertDescription>
                            {format(reservation.expiresAt, "MMMM d, yyyy 'at' h:mm a")}
                        </AlertDescription>
                   </Alert>
                </CardContent>
            </Card>

            {!isExpired && (
                <>
                <div className="flex items-center gap-4">
                    <Separator className="flex-1" />
                    <span className="text-sm text-muted-foreground">OR</span>
                    <Separator className="flex-1" />
                </div>

                 <Card className="w-full max-w-md mx-auto">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">Scan at Pharmacy</CardTitle>
                        <CardDescription>You scan the pharmacy's code</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="w-full" size="lg" onClick={() => router.push(`/reservations/pickup?id=${reservation.id}`)}>
                            <Camera className="mr-2 h-5 w-5" />
                            Scan Pharmacy QR Code
                        </Button>
                    </CardContent>
                </Card>
                </>
            )}


            <Card>
                <CardHeader>
                    <CardTitle>Reservation Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-start gap-3">
                        <Pill className="h-5 w-5 mt-1 text-primary" />
                        <div>
                            <p className="font-semibold">{reservation.prescription.medicineName}</p>
                            <p className="text-sm text-muted-foreground">
                                {reservation.prescription.dosage} - {reservation.prescription.frequency}
                            </p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 mt-1 text-primary" />
                        <div>
                            <p className="font-semibold">{reservation.pharmacy.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {reservation.pharmacy.address}
                            </p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" className="w-full" onClick={() => router.push('/dashboard')}>
                        Done
                    </Button>
                    <Button className="w-full" onClick={handleGetDirections}>
                        <Navigation className="mr-2 h-4 w-4" />
                        Get Directions
                    </Button>
                </CardFooter>
            </Card>

        </div>
    )

}
