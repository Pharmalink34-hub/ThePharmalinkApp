
"use client";

import { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Upload, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { signOut, updateProfile } from "firebase/auth";

export default function EditProfilePage() {
    const { user, auth } = useAuth();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [profileData, setProfileData] = useState({
        name: "",
        email: "",
        dob: "",
        bloodType: "",
        emergencyContact: "",
    });
    const [profileImage, setProfileImage] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.displayName || "",
                email: user.email || "",
                dob: "1990-05-15", // Placeholder
                bloodType: "O+", // Placeholder
                emergencyContact: "Jane Doe (555-0103)", // Placeholder
            });
            if(user.photoURL) {
              setProfileImage(user.photoURL);
            }
        }

        const storedProfile = localStorage.getItem('userProfile');
        if (storedProfile) {
            const stored = JSON.parse(storedProfile);
            setProfileData(prev => ({...prev, ...stored}));
        }

        const storedImage = localStorage.getItem('profileImage');
        if (storedImage) {
            setProfileImage(storedImage);
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setProfileData(prev => ({...prev, [id]: value}));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveChanges = async () => {
        if (!user) {
            toast({ variant: "destructive", title: "Not authenticated" });
            return;
        }
        try {
            // Only update displayName in Firebase Auth
            if (user.displayName !== profileData.name) {
                await updateProfile(user, {
                    displayName: profileData.name,
                });
            }

            // Save image to local storage for persistence on the current device
            if (profileImage) {
                localStorage.setItem('profileImage', profileImage);
            }
            // Save other profile data to local storage
            localStorage.setItem('userProfile', JSON.stringify(profileData));
            
            toast({
                title: "Profile Updated",
                description: "Your profile information has been saved.",
            });
            router.refresh(); // Refresh to show new name in layout
        } catch (error) {
             console.error("Profile update error:", error);
             toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update profile.",
            });
        }
    };

    const handleLogout = async () => {
        if (!auth) return;
        await signOut(auth);
        localStorage.removeItem('userProfile');
        localStorage.removeItem('profileImage');
        router.push('/login');
    };

    return (
        <div className="space-y-6">
             <div className="flex items-center gap-4 mb-6">
                 <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-2xl font-bold">Edit Profile</h1>
            </div>
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={profileImage || "https://i.imgur.com/sY7zayi.png"} alt={profileData.name} data-ai-hint="person portrait" />
                                <AvatarFallback>{profileData.name ? profileData.name.charAt(0) : 'U'}</AvatarFallback>
                            </Avatar>
                            <Button 
                                size="icon"
                                className="absolute bottom-0 right-0 rounded-full h-7 w-7"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload className="h-4 w-4" />
                                <span className="sr-only">Upload Photo</span>
                            </Button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </div>
                        <div>
                            <CardTitle className="text-xl">{profileData.name}</CardTitle>
                            <CardDescription>{profileData.email}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Separator />
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={profileData.name} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" value={profileData.email} onChange={handleInputChange} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob">Date of Birth</Label>
                            <Input id="dob" type="date" value={profileData.dob} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="bloodType">Blood Type</Label>
                            <Input id="bloodType" value={profileData.bloodType} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="emergencyContact">Emergency Contact</Label>
                            <Input id="emergencyContact" value={profileData.emergencyContact} onChange={handleInputChange} />
                        </div>
                    </div>
                     <Separator />
                     <div className="flex justify-between">
                        <Button variant="destructive" onClick={handleLogout} disabled={!auth}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out
                        </Button>
                        <Button onClick={handleSaveChanges}>
                            Save Changes
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
