
"use client";

import { useState, FormEvent } from "react";
import { Search, MapPin, PlusCircle, Trash2, MoreVertical, ArrowLeft, Frown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function PharmaciesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
            <h1 className="text-2xl font-bold">Find Pharmacies</h1>
            <p className="text-muted-foreground">Locate pharmacies and check medication availability.</p>
        </div>
      </div>
      
      <form onSubmit={handleSearchSubmit}>
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search by medicine, name, or location..." 
            className="pl-10 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </form>
      
        <div className="grid md:grid-cols-2 gap-8 flex-1">
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                <Search className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">Search for Pharmacies</h3>
                <p className="text-muted-foreground mt-2">
                    Enter a medication name, pharmacy name, or location in the search bar above to find what you're looking for.
                </p>
            </div>
            <div className="hidden md:block rounded-lg overflow-hidden border">
                <Image src="https://placehold.co/600x800.png" alt="Map of pharmacies" width={600} height={800} className="w-full h-full object-cover" data-ai-hint="city map" />
            </div>
        </div>
    </div>
  );
}
