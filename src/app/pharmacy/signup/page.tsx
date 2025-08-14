
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { PharmaLinkLogo } from "@/components/icons";
import { toast } from "@/hooks/use-toast";

export default function PharmacySignupPage() {
  const router = useRouter();
  const [pharmacyName, setPharmacyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // In a real app, this would handle Firebase authentication and create a pharmacy profile.
    // For this prototype, we'll simulate a successful signup.
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    toast({
        title: "Registration Successful",
        description: "Your pharmacy portal account has been created."
    });
    router.push('/pharmacy/dashboard');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
                <PharmaLinkLogo className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">PharmaLink</h1>
            </div>
          <CardTitle className="text-2xl">Register Your Pharmacy</CardTitle>
          <CardDescription>
            Create an account to manage your pharmacy on PharmaLink.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="grid gap-4">
             <div className="grid gap-2">
                <Label htmlFor="pharmacyName">Pharmacy Name</Label>
                <Input 
                    id="pharmacyName" 
                    placeholder="e.g., City Central Pharmacy" 
                    required 
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="staff@mypharmacy.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Account"}
            </Button>
          </form>
           <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/pharmacy/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
