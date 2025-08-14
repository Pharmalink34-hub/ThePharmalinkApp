
"use client";

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PharmaLinkLogo } from "@/components/icons";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PharmacyLoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would handle authentication here.
    // For this prototype, we'll just navigate to the dashboard.
    router.push('/pharmacy/dashboard');
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
                <PharmaLinkLogo className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">PharmaLink</h1>
            </div>
          <CardTitle className="text-2xl">Pharmacy Portal Login</CardTitle>
          <CardDescription>
            Enter your pharmacy credentials to access the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="staff@mypharmacy.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="ml-auto inline-block text-sm underline">
                  Forgot your password?
                </a>
              </div>
              <Input id="password" type="password" required />
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
           <div className="mt-4 text-center text-sm">
            Don't have a portal account?{" "}
            <Link href="/pharmacy/signup" className="underline">
              Register your pharmacy
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
