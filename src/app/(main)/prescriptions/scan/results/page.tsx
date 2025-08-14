
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, FileText, MapPin, Pill, Repeat, AlertTriangle, Navigation, ArrowLeft, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import type { ExtractAndFindPrescriptionOutput } from "@/ai/flows/extract-prescription-flow";
import { Skeleton } from "@/components/ui/skeleton";
import { addReservation } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";
import { addPrescription } from "@/lib/firestore";
import { toast } from "@/hooks/use-toast";


export default function ScanResultsPage() {
  const [result, setResult] = useState<ExtractAndFindPrescriptionOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const storedResult = localStorage.getItem('scanResult');
    if (storedResult) {
      setResult(JSON.parse(storedResult));
    }
    setLoading(false);
  }, []);

  const handleGetDirections = (pharmacy: ExtractAndFindPrescriptionOutput['pharmacies'][0]) => {
    const encodedAddress = encodeURIComponent(pharmacy.address);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
    window.open(url, '_blank');
  };

  const handleReserve = async (pharmacy: ExtractAndFindPrescriptionOutput['pharmacies'][0]) => {
    if (!user || !result) return;
    setReserving(pharmacy.name);
    try {
        const reservationDetails = {
            prescription: result.prescription,
            pharmacy: pharmacy
        };
        const reservationId = await addReservation(user.uid, reservationDetails);
        toast({ title: "Reservation Successful!", description: "Your prescription is reserved for 24 hours."});
        router.push(`/reservations/${reservationId}`);
    } catch (error) {
        console.error("Error creating reservation", error);
        toast({ variant: "destructive", title: "Reservation Failed", description: "Could not reserve the medication."});
    } finally {
        setReserving(null);
    }
  };

  const handleSavePrescription = async () => {
    if (!user || !result) {
        toast({ variant: "destructive", title: "Error", description: "Could not save prescription. No user or result data found."});
        return;
    }
    try {
        await addPrescription(user.uid, result.prescription);
        toast({ title: "Prescription Saved!", description: "The prescription has been added to your medication list." });
        localStorage.removeItem('scanResult'); // Clear after saving
        router.push('/prescriptions');
    } catch (error) {
        toast({ variant: "destructive", title: "Save Failed", description: "There was an error saving your prescription."});
        console.error("Error saving prescription:", error);
    }
  }


  if (loading) {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" disabled><ArrowLeft className="h-5 w-5" /></Button>
            </div>
             <div className="mb-6">
                <Skeleton className="h-7 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-8 w-1/2" />
            <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-10">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold">No Scan Data</h1>
        <p className="text-muted-foreground">We couldn't find any prescription data.</p>
        <Button onClick={() => router.push('/prescriptions/scan')} className="mt-4">
          Scan Again
        </Button>
      </div>
    );
  }

  const { prescription, pharmacies } = result;

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Scan Results</h1>
                <p className="text-muted-foreground">We've extracted the details from your prescription.</p>
            </div>
        </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Pill className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">{prescription.medicineName}</CardTitle>
              <CardDescription>{prescription.dosage} - {prescription.frequency}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
            {prescription.notes && (
                <Alert>
                    <FileText className="h-4 w-4" />
                    <AlertTitle>Instructions</AlertTitle>
                    <AlertDescription>{prescription.notes}</AlertDescription>
                </Alert>
            )}
            <div className="flex gap-2 mt-4">
                <Button onClick={handleSavePrescription} className="w-full">Save to My Meds</Button>
                <Button variant="outline" onClick={() => router.push('/prescriptions/scan')} className="w-full"><Repeat className="mr-2 h-4 w-4" />Scan Again</Button>
            </div>
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" /> Pharmacy Availability
        </h2>
        <p className="text-muted-foreground">Nearby pharmacies and stock status.</p>
      </div>

      <div className="space-y-4">
        {pharmacies.map((pharm, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{pharm.name}</CardTitle>
                  <CardDescription className="flex items-center pt-1">
                    {pharm.address}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{pharm.distance}</Badge>
              </div>
            </CardHeader>
            <CardContent>
               <div className="flex items-center">
                {pharm.inStock ? (
                  <div className="flex items-center text-green-600 font-medium">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    In Stock
                  </div>
                ) : (
                  <div className="flex items-center text-red-600 font-medium">
                    <XCircle className="h-5 w-5 mr-2" />
                    Out of Stock
                  </div>
                )}
              </div>
            </CardContent>
             <CardFooter className="flex flex-col sm:flex-row gap-2">
                {pharm.inStock ? (
                    <Button className="w-full" onClick={() => handleReserve(pharm)} disabled={!!reserving}>
                        {reserving === pharm.name ? 'Reserving...' : <><QrCode className="mr-2 h-4 w-4" /> Reserve for 24hr</>}
                    </Button>
                ) : (
                     <Button className="w-full" disabled>
                        Unavailable
                    </Button>
                )}
                <Button variant="outline" className="w-full" onClick={() => handleGetDirections(pharm)}>
                    <Navigation className="mr-2 h-4 w-4" />
                    Get Directions
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
