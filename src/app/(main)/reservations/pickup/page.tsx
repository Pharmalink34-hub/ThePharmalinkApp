
"use client";

import { useState, useRef, useEffect, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Camera, ArrowLeft, Loader2, AlertTriangle, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getReservation } from "@/lib/firestore";
import { useAuth } from "@/context/AuthContext";

function ScanPickupComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    setReservationId(searchParams.get('id'));
  }, [searchParams]);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        setHasCameraPermission(false);
      }
    };
    getCameraPermission();
  }, []);

  const handleScan = useCallback(async () => {
    // In a real app, you would use a QR scanning library on the video feed.
    // For this prototype, we'll simulate a successful scan by verifying the reservation ID.
    setIsVerifying(true);
    if (!reservationId || !user) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "No reservation or user ID found.",
        });
        setIsVerifying(false);
        return;
    }

    try {
      const reservation = await getReservation(reservationId);
      if (!reservation || reservation.userId !== user.uid) {
          toast({
              variant: "destructive",
              title: "Reservation Not Found",
              description: "This reservation is invalid, expired, or doesn't belong to you.",
          });
          return;
      }

      // In a real app, you'd update the reservation status in Firestore to 'completed'.
      // e.g. await updateReservationStatus(reservationId, 'completed');
      
      toast({
          title: "Pickup Confirmed!",
          description: `${reservation.prescription.medicineName} has been successfully picked up from ${reservation.pharmacy.name}.`,
          action: <CheckCheck className="h-5 w-5 text-green-500" />,
      });
      router.push("/dashboard");

    } catch (error) {
       toast({
            variant: "destructive",
            title: "Verification Failed",
            description: "An error occurred while verifying your pickup.",
        });
    } finally {
        setIsVerifying(false);
    }
  }, [reservationId, user, router, toast]);

  return (
    <div className="flex flex-col h-full items-center justify-center gap-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
            <div>
                <h1 className="text-2xl font-bold">Scan for Pickup</h1>
                <p className="text-muted-foreground">Scan the QR code at the pharmacy counter.</p>
            </div>
        </div>
      </div>

      <Card className="w-full max-w-md">
        <CardContent className="p-4">
          <div className="aspect-video bg-muted rounded-md overflow-hidden relative flex items-center justify-center">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            {hasCameraPermission === null && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                    <Loader2 className="h-8 w-8 animate-spin mb-2" />
                    <p>Starting camera...</p>
                </div>
            )}
            {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/80 text-destructive-foreground p-4 text-center">
                    <AlertTriangle className="h-8 w-8 mb-2" />
                    <p className="font-semibold">Camera Access Denied</p>
                </div>
            )}
            <div className="absolute inset-0 border-4 border-dashed border-primary/50 rounded-md" />
          </div>
        </CardContent>
      </Card>

      <div className="w-full max-w-md">
        <Button onClick={handleScan} className="w-full" size="lg" disabled={!hasCameraPermission || isVerifying}>
          {isVerifying ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Camera className="mr-2 h-5 w-5" />
          )}
          {isVerifying ? "Verifying..." : "Tap to Scan & Confirm Pickup"}
        </Button>
      </div>
    </div>
  );
}


export default function ScanPickupPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ScanPickupComponent />
        </Suspense>
    )
}
