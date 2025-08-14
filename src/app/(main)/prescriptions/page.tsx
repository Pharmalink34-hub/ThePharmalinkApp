
"use client";

import Link from "next/link";
import { PlusCircle, FileText, Clock, MoreHorizontal, Trash2, BellRing, ArrowLeft, Pill } from "lucide-react";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getPrescriptions, deletePrescription, updatePrescription } from "@/lib/firestore";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  medicineName: z.string().min(2, {
    message: "Medicine name must be at least 2 characters.",
  }),
  dosage: z.string().min(1, { message: "Dosage is required." }),
  frequency: z.string().min(1, { message: "Frequency is required." }),
  doctorName: z.string().optional(),
  notes: z.string().optional(),
});


type Prescription = {
    id: string;
    medicineName: string;
    dosage: string;
    frequency: string;
    nextDose?: string;
    status?: "Active" | "Completed";
    notes?: string;
    doctorName?: string;
};

export default function PrescriptionsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [prescriptionToDelete, setPrescriptionToDelete] = useState<string | null>(null);
  const [prescriptionToEdit, setPrescriptionToEdit] = useState<Prescription | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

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

  useEffect(() => {
    if (user) {
        const unsubscribe = getPrescriptions(user.uid, (userPrescriptions) => {
            const formattedPrescriptions = userPrescriptions.map((p: any) => ({
                ...p,
                status: p.status || "Active",
                nextDose: p.nextDose || "N/A" 
            }));
            setPrescriptions(formattedPrescriptions as Prescription[]);
            setLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    if (prescriptionToEdit) {
        form.reset({
            medicineName: prescriptionToEdit.medicineName,
            dosage: prescriptionToEdit.dosage,
            frequency: prescriptionToEdit.frequency,
            doctorName: prescriptionToEdit.doctorName,
            notes: prescriptionToEdit.notes,
        });
    }
  }, [prescriptionToEdit, form]);


  const handleDeletePrescription = async () => {
    if (!user || prescriptionToDelete === null) return;
    
    try {
        await deletePrescription(user.uid, prescriptionToDelete);
        toast({ title: "Prescription Deleted" });
    } catch (error) {
        console.error("Error deleting prescription:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete prescription." });
    } finally {
        setPrescriptionToDelete(null);
    }
  };

  const handleEditClick = (prescription: Prescription) => {
    setPrescriptionToEdit(prescription);
    setIsEditDialogOpen(true);
  };
  
  async function onEditSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !prescriptionToEdit) {
        toast({ variant: "destructive", title: "Error", description: "No prescription selected for editing."});
        return;
    }

    try {
        await updatePrescription(user.uid, prescriptionToEdit.id, values);
        toast({
          title: "Prescription Updated",
          description: `${values.medicineName} has been updated.`,
        });
        setIsEditDialogOpen(false);
        setPrescriptionToEdit(null);
    } catch (error) {
        console.error("Error updating prescription:", error);
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: "Could not update the prescription. Please try again.",
        });
    }
  }


  const SkeletonCard = () => (
      <Card>
          <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
          </CardHeader>
          <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
          </CardContent>
          <CardFooter>
              <Skeleton className="h-6 w-16" />
          </CardFooter>
      </Card>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
                <h1 className="text-2xl font-bold">My Prescriptions</h1>
                <p className="text-muted-foreground">Manage your medications and view details.</p>
            </div>
        </div>
      </div>
       <div className="mb-6 flex justify-end">
        <Button asChild>
          <Link href="/prescriptions/new">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Prescription
          </Link>
        </Button>
      </div>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Prescription</DialogTitle>
              <DialogDescription>Update the details of your medication.</DialogDescription>
            </DialogHeader>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-4 py-4">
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
                         <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Notes (Optional)</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="e.g., Take with food" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                     <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </DialogFooter>
                </form>
             </Form>
          </DialogContent>
      </Dialog>


      <AlertDialog onOpenChange={(open) => !open && setPrescriptionToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the prescription.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePrescription}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>

        {loading ? (
             <div className="space-y-4">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
             </div>
        ) : prescriptions.length > 0 ? (
            <div className="space-y-4">
                {prescriptions.map((p) => (
                <Card key={p.id}>
                    <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>{p.medicineName}</CardTitle>
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onSelect={() => handleEditClick(p)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem asChild>
                            <Link href="/notifications">
                                <BellRing className="mr-2 h-4 w-4" />
                                Set Reminder
                            </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={() => setPrescriptionToDelete(p.id)} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <CardDescription>{p.dosage}</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                        <FileText className="mr-2 h-4 w-4" />
                        <span>{p.frequency}</span>
                        </div>
                        <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4" />
                        <span>Next dose: {p.nextDose}</span>
                        </div>
                    </div>
                    </CardContent>
                    <CardFooter>
                        <Badge variant={p.status === 'Active' ? 'default' : 'secondary'} className={p.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : ''}>{p.status}</Badge>
                    </CardFooter>
                </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-20">
                <Pill className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Prescriptions Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">Add your first prescription by scanning or manual entry.</p>
            </div>
        )}
      </AlertDialog>
    </div>
  );
}
