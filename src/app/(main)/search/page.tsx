
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Navigation, MapPin, CheckCircle, XCircle, Search, Frown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, Suspense } from "react";
import { searchPharmacyOrMedicine, SearchPharmacyOrMedicineOutput } from "@/ai/flows/search-pharmacy-flow";
import { Badge } from "@/components/ui/badge";

function SearchResultsDisplay() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [results, setResults] = useState<SearchPharmacyOrMedicineOutput | null>(null);
    const [loading, setLoading] = useState(true);
    const query = searchParams.get('q');

    useEffect(() => {
        if (query) {
            const fetchResults = async () => {
                setLoading(true);
                try {
                    const searchResult = await searchPharmacyOrMedicine({ query });
                    setResults(searchResult);
                } catch (error) {
                    console.error("Failed to get search results", error);
                    setResults(null);
                } finally {
                    setLoading(false);
                }
            };
            fetchResults();
        } else {
            setLoading(false);
        }
    }, [query]);

    const handleGetDirections = (pharmacy: SearchPharmacyOrMedicineOutput['results'][0]) => {
        const encodedAddress = encodeURIComponent(pharmacy.address);
        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
        window.open(url, '_blank');
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Search Results</h1>
                    {query && <p className="text-muted-foreground">Showing results for: "{query}"</p>}
                </div>
            </div>
            
            {loading && (
                 <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            )}

            {!loading && (!results || results.results.length === 0) && (
                <div className="text-center py-20">
                    <Frown className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Results Found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Sorry, we couldn't find anything for "{query}". Try a different search.
                    </p>
                     <Button onClick={() => router.push('/dashboard')} className="mt-4">
                        <Search className="mr-2 h-4 w-4" /> Back to Search
                    </Button>
                </div>
            )}
            
            {!loading && results && results.results.length > 0 && (
                <div className="space-y-4">
                    {results.results.map((pharm, index) => (
                        <Card key={index}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>{pharm.name}</CardTitle>
                                    <CardDescription className="flex items-center pt-1">
                                        <MapPin className="h-4 w-4 mr-1" /> {pharm.address}
                                    </CardDescription>
                                </div>
                                <Badge variant="secondary">{pharm.distance}</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {results.searchQuery.toLowerCase().includes('lisinopril') || results.searchQuery.toLowerCase().includes('metformin') ? (
                                    pharm.hasMedicine ? (
                                        <div className="flex items-center text-green-600">
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            <span className="font-medium">In Stock</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center text-red-600">
                                            <XCircle className="h-4 w-4 mr-2" />
                                            <span className="font-medium">Out of Stock</span>
                                        </div>
                                    )
                                ) : <div className="h-6" />}
                            </CardContent>
                             <CardFooter>
                                <Button className="w-full" variant="outline" onClick={() => handleGetDirections(pharm)}>
                                    <Navigation className="mr-2 h-4 w-4" /> Get Directions
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SearchResultsDisplay />
        </Suspense>
    )
}
