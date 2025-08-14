
"use client";

import { useState, useEffect } from "react";
import { PlusCircle, User, Phone, Mail, MoreVertical, Building, Heart, ArrowLeft, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getContacts, addContact, deleteContact } from "@/lib/firestore";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


type Contact = {
    id: string;
    name: string;
    role: string;
    phone: string;
    email: string;
    type: "Doctor" | "Pharmacy" | "Family" | "Other";
    avatar: string;
}

const typeIcons = {
    Doctor: <User className="h-4 w-4" />,
    Pharmacy: <Building className="h-4 w-4" />,
    Family: <Heart className="h-4 w-4" />,
    Other: <User className="h-4 w-4" />,
};

export default function ContactsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<string | null>(null);

  const [newContact, setNewContact] = useState({
      name: "",
      role: "",
      phone: "",
      email: "",
      type: ""
  });
  
  useEffect(() => {
    if (user) {
        const unsubscribe = getContacts(user.uid, (userContacts) => {
            setContacts(userContacts as Contact[]);
            setLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewContact(prev => ({...prev, [id]: value}));
  };

  const handleTypeChange = (value: string) => {
    setNewContact(prev => ({...prev, type: value}));
  };
  
  const handleSaveContact = async () => {
    if (!user) return;
    if (!newContact.name || !newContact.type) {
        toast({ variant: "destructive", title: "Validation Error", description: "Name and type are required." });
        return;
    }

    const contactData = {
        ...newContact,
        avatar: newContact.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase(),
    };

    try {
        await addContact(user.uid, contactData);
        toast({ title: "Contact Saved" });
    } catch (error) {
        console.error("Error saving contact:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not save contact." });
    }
    
    setNewContact({ name: "", role: "", phone: "", email: "", type: "" });
    setOpen(false);
  };
  
  const handleDeleteContact = async () => {
    if (!user || !contactToDelete) return;
    try {
        await deleteContact(user.uid, contactToDelete);
        toast({ title: "Contact Deleted" });
    } catch (error) {
        console.error("Error deleting contact:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete contact." });
    } finally {
        setContactToDelete(null);
    }
  };


  const SkeletonCard = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex justify-end gap-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
              <h1 className="text-2xl font-bold">Medical Contacts</h1>
              <p className="text-muted-foreground">Your network of health professionals and family.</p>
          </div>
        </div>
      </div>
      
      <div className="mb-6 flex justify-end">
         <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Contact</DialogTitle>
              <DialogDescription>Enter the details for your new contact.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" placeholder="e.g., Dr. Smith" className="col-span-3" value={newContact.name} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">Role</Label>
                <Input id="role" placeholder="e.g., Cardiologist" className="col-span-3" value={newContact.role} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">Phone</Label>
                <Input id="phone" type="tel" placeholder="555-123-4567" className="col-span-3" value={newContact.phone} onChange={handleInputChange} />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                <Input id="email" type="email" placeholder="contact@email.com" className="col-span-3" value={newContact.email} onChange={handleInputChange}/>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">Type</Label>
                 <Select onValueChange={handleTypeChange} value={newContact.type}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Doctor">Doctor</SelectItem>
                        <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                        <SelectItem value="Family">Family</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleSaveContact}>Save Contact</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

    <AlertDialog onOpenChange={(open) => !open && setContactToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the contact.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteContact}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>

        {loading ? (
             <div className="space-y-4">
                <SkeletonCard /><SkeletonCard /><SkeletonCard />
            </div>
        ) : contacts.length > 0 ? (
            <div className="space-y-4">
                {contacts.map((contact, index) => (
                <Card key={contact.id}>
                    <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarImage src={`https://placehold.co/100x100.png?text=${contact.avatar}`} alt={contact.name} data-ai-hint="person portrait" />
                                <AvatarFallback>{contact.avatar}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle>{contact.name}</CardTitle>
                                <CardDescription className="flex items-center gap-1.5 pt-1">
                                    {typeIcons[contact.type as keyof typeof typeIcons]} {contact.role}
                                </CardDescription>
                            </div>
                        </div>
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={() => setContactToDelete(contact.id)} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    </CardHeader>
                    <CardContent className="flex justify-end gap-2">
                    <a href={`tel:${contact.phone}`} className="w-full">
                        <Button variant="outline" className="w-full">
                        <Phone className="mr-2 h-4 w-4" /> Call
                        </Button>
                    </a>
                    <a href={`mailto:${contact.email}`} className="w-full">
                        <Button variant="outline" className="w-full">
                        <Mail className="mr-2 h-4 w-4" /> Email
                        </Button>
                    </a>
                    </CardContent>
                </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-20">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Contacts Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">Add your first contact to get started.</p>
            </div>
        )}
     </AlertDialog>
    </div>
  );
}
