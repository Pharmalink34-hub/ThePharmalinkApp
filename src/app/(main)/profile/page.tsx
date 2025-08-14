
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronRight, FilePenLine, Pill, Wallet, Bell, MessageSquare, History, ArrowLeft, LogOut, SunMoon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { signOut } from "firebase/auth";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
    const { user, auth } = useAuth();
    const router = useRouter();
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [userName, setUserName] = useState("User");

    useEffect(() => {
        if (user) {
            setUserName(user.displayName || "User");
            setProfileImage(user.photoURL);
        }
        const storedImage = localStorage.getItem('profileImage');
        if (storedImage) {
            setProfileImage(storedImage);
        }
    }, [user]);

    const handleLogout = async () => {
        if (!auth) return;
        await signOut(auth);
        localStorage.removeItem('userProfile');
        localStorage.removeItem('profileImage');
        router.push('/login');
    };

    const profileLinks = [
        { href: "/profile/edit", label: "Edit Profile", icon: FilePenLine },
        { href: "/prescriptions", label: "My Prescriptions", icon: Pill },
        { href: "/reservations", label: "My Reservations", icon: History },
        { href: "/health-record", label: "Health wallet", icon: Wallet },
        { href: "/profile/display", label: "Display Settings", icon: SunMoon },
        { href: "/notifications", label: "Notification Center", icon: Bell },
        { href: "/support", label: "Support/Contact us", icon: MessageSquare },
    ]
    
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                 <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-2xl font-bold">My Profile</h1>
            </div>

            <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                    <AvatarImage src={profileImage || "https://i.imgur.com/sY7zayi.png"} alt={userName} data-ai-hint="person portrait" />
                    <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h2 className="text-xl font-semibold">Hi, {userName}</h2>
                    <p className="text-muted-foreground">Welcome to Pharmalink</p>
                </div>
            </div>

            <div className="space-y-2">
                {profileLinks.map((link) => (
                    <Link href={link.href} key={link.href} className="flex items-center justify-between p-4 rounded-lg hover:bg-muted">
                        <div className="flex items-center gap-4">
                            <link.icon className="h-6 w-6 text-primary" />
                            <span className="text-md font-medium">{link.label}</span>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </Link>
                ))}
            </div>

            <Separator />

            <Button variant="outline" className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-5 w-5" />
                Log Out
            </Button>
        </div>
    );
}
