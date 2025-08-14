
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Moon, Sun, Laptop } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useFontSize } from "@/context/FontSizeContext";
import { cn } from "@/lib/utils";


export default function DisplaySettingsPage() {
    const router = useRouter();
    const { fontSize, setFontSize } = useFontSize();
    const { theme, setTheme } = useTheme();

    const fontOptions = [
        { label: "Small", value: 'text-sm', sizeClass: 'text-sm' },
        { label: "Medium", value: 'text-base', sizeClass: 'text-base' },
        { label: "Large", value: 'text-lg', sizeClass: 'text-lg' },
    ];
    
    const themeOptions = [
        { label: "Light", value: "light", icon: Sun },
        { label: "Dark", value: "dark", icon: Moon },
        { label: "System", value: "system", icon: Laptop },
    ]

    return (
        <div className="space-y-6">
             <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Display Settings</h1>
                    <p className="text-muted-foreground">Customize the appearance of the app.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Theme</CardTitle>
                    <CardDescription>
                        Select a theme for the application.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between gap-2">
                         {themeOptions.map(option => (
                             <Button 
                                key={option.value}
                                variant={theme === option.value ? "default" : "outline"} 
                                className="w-full"
                                onClick={() => setTheme(option.value)}
                            >
                                <option.icon className="mr-2 h-4 w-4" />
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Font Size</CardTitle>
                    <CardDescription>
                        Choose your preferred text size for better readability across the application.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className={cn("p-4 border rounded-md text-center", fontSize)}>
                        This is how the text will look.
                    </p>
                    <div className="flex justify-between gap-2">
                        {fontOptions.map(option => (
                             <Button 
                                key={option.value}
                                variant={fontSize === option.value ? "default" : "outline"} 
                                className="w-full"
                                onClick={() => setFontSize(option.value as 'text-sm' | 'text-base' | 'text-lg')}
                            >
                                {fontSize === option.value && <Check className="mr-2 h-4 w-4" />}
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
