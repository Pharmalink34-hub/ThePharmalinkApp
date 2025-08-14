
"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Loader2, Home, Pill, Calendar, User, ScanLine } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatWidget } from "@/components/ChatWidget";
import { useFontSize } from "@/context/FontSizeContext";
import { StatusBar } from "@/components/StatusBar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      // If user is not logged in, redirect them to the login page.
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/prescriptions", label: "Meds", icon: Pill },
    { href: "/appointments", label: "Visits", icon: Calendar },
    { href: "/profile", label: "Profile", icon: User },
  ];

  const NavLink = ({ href, label, icon: Icon, isBottomNav = false }: { href: string; label:string; icon: React.ElementType, isBottomNav?: boolean }) => {
    const isActive = pathname === href;
    return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 transition-colors text-muted-foreground hover:text-primary",
        isActive && "text-primary",
        !isBottomNav && "flex-row justify-start gap-3 rounded-lg p-3 text-base font-medium",
        !isBottomNav && isActive && "bg-muted"
      )}
    >
      <Icon className={cn("h-5 w-5", !isBottomNav && "h-4 w-4")} />
      <span className={cn("text-xs font-medium", !isBottomNav && "text-base")}>{label}</span>
    </Link>
  )};

  return (
    <div className={cn("flex flex-col min-h-screen w-full bg-muted font-body antialiased")}>
      <div className="flex flex-col flex-1 max-w-md mx-auto w-full bg-background shadow-lg">
        <StatusBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24">
            {children}
        </main>

        <ChatWidget />

        <footer className="sticky bottom-0 z-10 mt-auto border-t bg-background">
          <nav className="grid grid-cols-5 h-16 items-center justify-around">
              <NavLink href="/dashboard" label="Home" icon={Home} isBottomNav />
              <NavLink href="/prescriptions" label="Meds" icon={Pill} isBottomNav />
               <div className="relative flex justify-center">
                  <Button asChild size="icon" className="w-16 h-16 rounded-full shadow-lg -translate-y-6">
                      <Link href="/prescriptions/scan">
                          <ScanLine className="h-8 w-8" />
                          <span className="sr-only">Scan Prescription</span>
                      </Link>
                  </Button>
              </div>
              <NavLink href="/appointments" label="Visits" icon={Calendar} isBottomNav />
              <NavLink href="/profile" label="Profile" icon={User} isBottomNav />
          </nav>
        </footer>
      </div>
    </div>
  );
}
