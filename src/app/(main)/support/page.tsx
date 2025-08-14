
"use client";

import { Phone, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function SupportPage() {
    const router = useRouter();

    return (
        <div>
             <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                 <div>
                    <h1 className="text-2xl font-bold">Support</h1>
                    <p className="text-muted-foreground">Get help and find answers to your questions.</p>
                </div>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Contact Us Directly</CardTitle>
                        <CardDescription>For urgent matters or direct support, please use the details below.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <Phone className="h-6 w-6 text-primary" />
                            <div>
                                <p className="font-semibold">Phone Support</p>
                                <a href="tel:1-800-555-PHAR" className="text-muted-foreground hover:underline">1-800-555-PHAR (7427)</a>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Mail className="h-6 w-6 text-primary" />
                            <div>
                                <p className="font-semibold">Email Support</p>
                                <a href="mailto:support@pharmalink.com" className="text-muted-foreground hover:underline">support@pharmalink.com</a>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Frequently Asked Questions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                        <p><strong>Q: How do I add a new prescription?</strong><br />A: Go to the "Meds" tab and tap "Add Prescription". You can enter details manually or scan your prescription label.</p>
                        <p><strong>Q: Can I set reminders for my medication?</strong><br />A: Yes, on the "Meds" tab, tap the three-dot menu on a prescription card and select "Set Reminder".</p>
                        <p><strong>Q: How accurate is the prescription scan?</strong><br />A: Our AI is highly accurate, but you should always verify the extracted information before saving.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
