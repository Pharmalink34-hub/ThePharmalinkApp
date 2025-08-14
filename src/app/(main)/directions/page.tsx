
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Navigation, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, Suspense } from "react";

interface Pharmacy {
    name: string;
    address: string;
    distance: string;
}

function DirectionsDisplay() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
    const [loading, setLoading] = useState(true);

    const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    useEffect(() => {
        const name = searchParams.get('name');
        const address = searchParams.get('address');
        const distance = searchParams.get('distance');

        if (name && address && distance) {
            setPharmacy({ name, address, distance });
        }
        setLoading(false);
    }, [searchParams]);

    const handleGetDirections = () => {
        if (!pharmacy) return;
        const encodedAddress = encodeURIComponent(pharmacy.address);
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
        window.open(url, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold">Directions</h1>
                  <p className="text-muted-foreground">Open in Google Maps for navigation.</p>
                </div>
            </div>

            {loading && (
                 <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            )}

            {!loading && !pharmacy && (
                <div className="text-center py-20">
                    <p className="text-muted-foreground">Pharmacy details not found.</p>
                    <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
                </div>
            )}
            
            {pharmacy && (
                <div className="space-y-4">
                    <Card>
                         <CardHeader>
                            <CardTitle>{pharmacy.name}</CardTitle>
                            <CardDescription className="flex items-center pt-1">
                                <MapPin className="h-4 w-4 mr-1" /> {pharmacy.address}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-muted-foreground">
                                Distance: {pharmacy.distance}
                           </p>
                        </CardContent>
                        <CardFooter>
                             <Button className="w-full" onClick={handleGetDirections}>
                                <Navigation className="mr-2 h-4 w-4" />
                                Open in Google Maps
                            </Button>
                        </CardFooter>
                    </Card>

                    <div className="rounded-lg overflow-hidden border h-[400px]">
                         {mapsApiKey ? (
                            <iframe
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                loading="lazy"
                                allowFullScreen
                                src={`https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${encodeURIComponent(pharmacy.address)}`}>
                            </iframe>
                        ) : (
                             <Image
                                src="https://placehold.co/800x600.png"
                                alt={`Map showing location of ${pharmacy.name}`}
                                width={800}
                                height={600}
                                className="w-full h-full object-cover"
                                data-ai-hint="city map"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}


export default function DirectionsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DirectionsDisplay />
        </Suspense>
    )
}
