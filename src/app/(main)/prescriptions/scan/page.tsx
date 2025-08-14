
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, AlertTriangle, ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { extractAndFindPrescription } from "@/ai/flows/extract-prescription-flow";
import { Separator } from "@/components/ui/separator";

export default function ScanPrescriptionPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Not Supported",
          description: "Your browser does not support camera access.",
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings.",
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);
  
  const processImage = useCallback(async (photoDataUri: string) => {
    setIsProcessing(true);
    try {
      const result = await extractAndFindPrescription({ photoDataUri });
      localStorage.setItem('scanResult', JSON.stringify(result));
      router.push('/prescriptions/scan/results');
    } catch (error) {
      console.error("Error during AI processing:", error);
      toast({
        variant: "destructive",
        title: "Scan Failed",
        description: "Could not extract details from the prescription. Please try again.",
      });
    } finally {
        setIsProcessing(false);
    }
  }, [toast, router]);


  const handleScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      toast({ variant: "destructive", title: "Could not process image." });
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photoDataUri = canvas.toDataURL("image/jpeg");
    
    processImage(photoDataUri);
    
  }, [toast, processImage]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        if (dataUri) {
            processImage(dataUri);
        } else {
            toast({
                variant: 'destructive',
                title: 'File Read Error',
                description: 'Could not read the selected file.'
            })
        }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col h-full items-center justify-center gap-4">
       <div className="w-full max-w-md">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Scan or Upload</h1>
                    <p className="text-muted-foreground">
                    Use your camera or upload an image.
                    </p>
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
            <canvas ref={canvasRef} className="hidden" />
            {hasCameraPermission === null && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                    <Loader2 className="h-8 w-8 animate-spin mb-2" />
                    <p>Requesting camera...</p>
                </div>
            )}
             {hasCameraPermission === false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/80 text-destructive-foreground p-4 text-center">
                    <AlertTriangle className="h-8 w-8 mb-2" />
                    <p className="font-semibold">Camera Access Denied</p>
                    <p className="text-sm">Enable permissions or upload an image.</p>
                </div>
            )}
            <div className="absolute inset-0 border-4 border-dashed border-primary/50 rounded-md" />
          </div>
        </CardContent>
      </Card>
      
      { isProcessing && (
         <div className="w-full max-w-md text-center">
            <Loader2 className="mr-2 h-8 w-8 animate-spin inline-block" />
            <p className="text-muted-foreground">Analyzing your prescription...</p>
        </div>
      )}

      { !isProcessing && (
        <div className="w-full max-w-md space-y-4">
          {hasCameraPermission === true && (
            <Button
              onClick={handleScan}
              disabled={isProcessing}
              className="w-full"
              size="lg"
            >
              <Camera className="mr-2 h-5 w-5" />
              Scan Prescription
            </Button>
          )}

           {hasCameraPermission === true && (
            <div className="flex items-center gap-2">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">OR</span>
                <Separator className="flex-1" />
            </div>
           )}
            
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*"
           />
           <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full"
              variant="secondary"
              size="lg"
            >
              <Upload className="mr-2 h-5 w-5" />
              Upload from Gallery
            </Button>

          {hasCameraPermission === false && (
             <Alert variant="destructive" className="w-full max-w-md">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Camera Access Is Recommended</AlertTitle>
              <AlertDescription>
                For the best experience, enable camera access. You can still upload an image.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </div>
  );
}
