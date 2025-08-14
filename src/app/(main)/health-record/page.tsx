
"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Syringe, ShieldAlert, HeartPulse, Microscope, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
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
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getHealthRecords, addHealthRecord, deleteHealthRecord } from "@/lib/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";


export type RecordItem = {
    id: string; // Firestore IDs are strings
    name: string;
    [key: string]: any;
};

export type HealthRecordCategory = "allergies" | "conditions" | "immunizations" | "vitals";

export type HealthRecords = {
    allergies: (RecordItem & { severity: string })[];
    conditions: (RecordItem & { diagnosed: string })[];
    immunizations: (RecordItem & { date: string })[];
    vitals: (RecordItem & { value: string; date: string })[];
};

const AddRecordDialog = ({ category, onSave }: { category: HealthRecordCategory, onSave: (category: HealthRecordCategory, newItem: any) => void }) => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [detail, setDetail] = useState("");
    const [detail2, setDetail2] = useState("");

    const categoryLabels: Record<HealthRecordCategory, { title: string, namePlaceholder: string, detailLabel: string, detailPlaceholder: string, detailType: string, detail2Label?: string, detail2Placeholder?: string }> = {
        allergies: { title: "Allergy", namePlaceholder: "e.g., Aspirin", detailLabel: "Severity", detailPlaceholder: "e.g., Mild", detailType: "text" },
        conditions: { title: "Condition", namePlaceholder: "e.g., Asthma", detailLabel: "Diagnosed Date", detailPlaceholder: "", detailType: "date" },
        immunizations: { title: "Immunization", namePlaceholder: "e.g., Tetanus Shot", detailLabel: "Date", detailPlaceholder: "", detailType: "date" },
        vitals: { title: "Vital", namePlaceholder: "e.g., Blood Sugar", detailLabel: "Value", detailPlaceholder: "e.g., 95 mg/dL", detailType: "text", detail2Label: "Date", detail2Placeholder: "" },
    };

    const currentCategory = categoryLabels[category];

    const handleSave = () => {
        if (!name || !detail || (category === 'vitals' && !detail2)) {
            toast({ variant: "destructive", title: "Please fill in all required fields."});
            return;
        }

        let newItemData: Omit<RecordItem, 'id'> = { name: "" };
        if (category === 'allergies') {
            newItemData = { name, severity: detail };
        } else if (category === 'conditions') {
            newItemData = { name, diagnosed: detail };
        } else if (category === 'immunizations') {
            newItemData = { name, date: detail };
        } else if (category === 'vitals') {
            newItemData = { name, value: detail, date: detail2 };
        }

        onSave(category, newItemData);
        setName("");
        setDetail("");
        setDetail2("");
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="ml-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add
            </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
            <DialogTitle>Add New {currentCategory.title}</DialogTitle>
            <DialogDescription>Enter the details for the new record.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" placeholder={currentCategory.namePlaceholder} className="col-span-3" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="detail" className="text-right">{currentCategory.detailLabel}</Label>
                <Input id="detail" placeholder={currentCategory.detailPlaceholder} type={currentCategory.detailType} className="col-span-3" value={detail} onChange={(e) => setDetail(e.target.value)} />
            </div>
            {category === 'vitals' && (
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="detail2" className="text-right">{currentCategory.detail2Label}</Label>
                    <Input id="detail2" type="date" className="col-span-3" value={detail2} onChange={(e) => setDetail2(e.target.value)} />
                </div>
            )}
            </div>
            <DialogFooter>
            <Button type="submit" onClick={handleSave}>Save Record</Button>
            </DialogFooter>
        </DialogContent>
        </Dialog>
    );
};


export default function HealthRecordPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [healthRecords, setHealthRecords] = useState<HealthRecords | null>(null);
  const [loading, setLoading] = useState(true);
  const [recordToDelete, setRecordToDelete] = useState<{ category: HealthRecordCategory; id: string } | null>(null);

  useEffect(() => {
    if (user) {
        const unsubscribe = getHealthRecords(user.uid, (records) => {
            setHealthRecords(records);
            setLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);

  const handleSaveRecord = async (category: HealthRecordCategory, newItemData: Omit<RecordItem, 'id'>) => {
    if (!user) return;
    try {
        await addHealthRecord(user.uid, category, newItemData);
        toast({ title: "Record Saved", description: "Your health record has been updated." });
    } catch (error) {
        console.error("Error saving record:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not save the record." });
    }
  };

  const handleDeleteRecord = async () => {
    if (!user || !recordToDelete) return;

    const { category, id } = recordToDelete;
    try {
        await deleteHealthRecord(user.uid, category, id);
        toast({ title: "Record Deleted", description: "The record has been removed." });
    } catch (error) {
        console.error("Error deleting record:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete the record." });
    } finally {
        setRecordToDelete(null);
    }
  };
  
  const showDeleteDialog = (category: HealthRecordCategory, id: string) => {
      setRecordToDelete({ category, id });
  }

  const RecordSkeleton = () => (
      <div className="space-y-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
      </div>
  );

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Health Record</h1>
            <p className="text-muted-foreground">A comprehensive overview of your health information.</p>
          </div>
      </div>

     <AlertDialog onOpenChange={(open) => !open && setRecordToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the record.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>

        <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
            <AccordionItem value="item-1">
            <AccordionTrigger className="text-lg font-medium">
                <div className="flex items-center"><ShieldAlert className="mr-3 h-5 w-5 text-primary" />Allergies</div>
            </AccordionTrigger>
            <AccordionContent>
                <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center mb-4"><h3 className="text-md font-semibold">Known Allergies</h3><AddRecordDialog category="allergies" onSave={handleSaveRecord} /></div>
                     {loading ? <RecordSkeleton /> : healthRecords?.allergies.length ? (
                        <div className="space-y-2">
                            {healthRecords.allergies.map((item) => <div key={item.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50 group"><span>{item.name}</span><div className="flex items-center gap-2"><Badge variant="destructive">{item.severity}</Badge><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => showDeleteDialog('allergies', item.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button></AlertDialogTrigger></div></div>)}
                        </div>
                    ) : <p className="text-sm text-muted-foreground">No allergies recorded.</p>}
                </CardContent>
                </Card>
            </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
            <AccordionTrigger className="text-lg font-medium">
                <div className="flex items-center"><Microscope className="mr-3 h-5 w-5 text-primary" />Health Conditions</div>
            </AccordionTrigger>
            <AccordionContent>
                <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center mb-4"><h3 className="text-md font-semibold">Diagnosed Conditions</h3><AddRecordDialog category="conditions" onSave={handleSaveRecord}/></div>
                    {loading ? <RecordSkeleton /> : healthRecords?.conditions.length ? (
                        <div className="space-y-2">
                            {healthRecords.conditions.map((item) => <div key={item.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50 group"><span>{item.name}</span><div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">Diagnosed: {item.diagnosed}</span><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => showDeleteDialog('conditions', item.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button></AlertDialogTrigger></div></div>)}
                        </div>
                    ) : <p className="text-sm text-muted-foreground">No conditions recorded.</p>}
                </CardContent>
                </Card>
            </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
            <AccordionTrigger className="text-lg font-medium">
                <div className="flex items-center"><Syringe className="mr-3 h-5 w-5 text-primary" />Immunizations</div>
            </AccordionTrigger>
            <AccordionContent>
                <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center mb-4"><h3 className="text-md font-semibold">Vaccination History</h3><AddRecordDialog category="immunizations" onSave={handleSaveRecord}/></div>
                    {loading ? <RecordSkeleton /> : healthRecords?.immunizations.length ? (
                        <div className="space-y-2">
                            {healthRecords.immunizations.map((item) => <div key={item.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50 group"><span>{item.name}</span><div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">{item.date}</span><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => showDeleteDialog('immunizations', item.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button></AlertDialogTrigger></div></div>)}
                        </div>
                    ) : <p className="text-sm text-muted-foreground">No immunizations recorded.</p>}
                </CardContent>
                </Card>
            </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4">
            <AccordionTrigger className="text-lg font-medium">
                <div className="flex items-center"><HeartPulse className="mr-3 h-5 w-5 text-primary" />Vitals</div>
            </AccordionTrigger>
            <AccordionContent>
                <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center mb-4"><h3 className="text-md font-semibold">Recent Vitals</h3><AddRecordDialog category="vitals" onSave={handleSaveRecord}/></div>
                    {loading ? <RecordSkeleton /> : healthRecords?.vitals.length ? (
                        <div className="space-y-2">
                            {healthRecords.vitals.map((item) => <div key={item.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50 group"><span>{item.name}: <strong>{item.value}</strong></span><div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">as of {item.date}</span><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => showDeleteDialog('vitals', item.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button></AlertDialogTrigger></div></div>)}
                        </div>
                    ) : <p className="text-sm text-muted-foreground">No vitals recorded.</p>}
                </CardContent>
                </Card>
            </AccordionContent>
            </AccordionItem>
        </Accordion>
      </AlertDialog>
    </div>
  );
}
