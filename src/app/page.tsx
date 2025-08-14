
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Smartphone, Store } from "lucide-react";
import { PharmaLinkLogo } from "@/components/icons";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted p-4">
        <div className="text-center mb-12">
            <div className="flex justify-center items-center gap-3 mb-2">
              <PharmaLinkLogo className="h-10 w-10 text-primary" />
              <h1 className="text-4xl font-bold">PharmaLink</h1>
            </div>
            <p className="text-lg text-muted-foreground">Your Health, Connected.</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
            <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Smartphone className="h-8 w-8 text-primary" />
                        <CardTitle className="text-2xl">User Mobile App</CardTitle>
                    </div>
                    <CardDescription>
                        The primary application for users to manage prescriptions, find pharmacies, and track their health.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/splash">
                        <Button className="w-full">
                           Go to App <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </CardContent>
            </Card>

             <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                     <div className="flex items-center gap-3">
                        <Store className="h-8 w-8 text-primary" />
                        <CardTitle className="text-2xl">Pharmacy Portal</CardTitle>
                    </div>
                    <CardDescription>
                       The interface for pharmacy staff to manage inventory, handle reservations, and fulfill orders.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/pharmacy/login">
                        <Button className="w-full">
                           Go to Portal <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
