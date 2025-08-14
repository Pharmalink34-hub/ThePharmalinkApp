
"use client"

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { UploadCloud, Pill, ArrowLeft } from 'lucide-react';
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { addPrescription } from "@/lib/firestore";

const formSchema = z.object({
  medicineName: z.string().min(2, {
    message: "Medicine name must be at least 2 characters.",
  }),
  dosage: z.string().min(1, { message: "Dosage is required." }),
  frequency: z.string().min(1, { message: "Frequency is required." }),
  doctorName: z.string().optional(),
  notes: z.string().optional(),
});

export default function NewPrescriptionPage() {
  const router = useRouter();
  const { user } = useAuth();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      medicineName: "",
      dosage: "",
      frequency: "",
      doctorName: "",
      notes: ""
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Not Authenticated", description: "You must be logged in to add a prescription."});
        return;
    }

    try {
        await addPrescription(user.uid, values);
        toast({
          title: "Prescription Saved",
          description: `${values.medicineName} has been added to your list.`,
        });
        form.reset();
        router.push("/prescriptions");
    } catch (error) {
        console.error("Error saving prescription:", error);
        toast({
          variant: "destructive",
          title: "Save Failed",
          description: "Could not save the prescription. Please try again.",
        });
    }
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
            <h1 className="text-2xl font-bold">Add New Prescription</h1>
            <p className="text-muted-foreground">Choose to scan or manually enter prescription details.</p>
        </div>
      </div>

      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual"><Pill className="mr-2 h-4 w-4" />Manual Entry</TabsTrigger>
          <TabsTrigger value="scan"><UploadCloud className="mr-2 h-4 w-4" />Scan/Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="manual">
            <Card>
                <CardHeader>
                    <CardTitle>Manual Prescription Entry</CardTitle>
                    <CardDescription>Fill in the details of your medication below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <FormField
                            control={form.control}
                            name="medicineName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Medicine Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Lisinopril" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="dosage"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Dosage</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., 10mg" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="frequency"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Frequency</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Once a day" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="doctorName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Prescribing Doctor (Optional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Dr. Smith" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Notes (Optional)</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="e.g., Take with food" {...field} />
                                </FormControl>
                                <FormDescription>Any special instructions or notes.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        <Button type="submit">Save Prescription</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="scan">
          <Card>
            <CardHeader>
                <CardTitle>Scan Prescription</CardTitle>
                <CardDescription>Use your camera to scan a prescription label and automatically extract details.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center text-center gap-4">
              <UploadCloud className="w-16 h-16 text-muted-foreground" />
              <p>Point your camera at the prescription bottle or paper.</p>
              <Button asChild className="w-full max-w-xs">
                <Link href="/prescriptions/scan">Start Scan</Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
