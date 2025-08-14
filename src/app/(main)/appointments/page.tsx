
"use client"

import { useState, useEffect } from "react";
import { PlusCircle, Calendar, Clock, MapPin, MoreHorizontal, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getUpcomingAppointments, addAppointment, deleteAppointment } from "@/lib/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";

type Appointment = {
    id: string;
    title: string;
    doctor: string;
    time: string;
    location: string;
    type: string;
    datetime: string;
}

export default function AppointmentsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [open, setOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null);

  const [newAppointment, setNewAppointment] = useState({
    title: "",
    doctor: "",
    datetime: "",
    location: "",
    notes: ""
  });

  useEffect(() => {
    if (user) {
        const unsubscribe = getUpcomingAppointments(user.uid, (userAppointments) => {
            setAppointments(userAppointments as Appointment[]);
            setLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setNewAppointment(prev => ({...prev, [id]: value}));
  };

  const handleSaveAppointment = async () => {
    if (!user) return;
    if (!newAppointment.title || !newAppointment.datetime) {
      toast({ variant: "destructive", title: "Validation Error", description: "Please fill in at least Title and Date & Time." });
      return;
    }
    const date = new Date(newAppointment.datetime);
    const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const formattedDate = date.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const appointmentData = {
      title: newAppointment.title,
      doctor: newAppointment.doctor,
      time: `${formattedDate} at ${formattedTime}`,
      location: newAppointment.location,
      notes: newAppointment.notes,
      type: "General", // Default type
      datetime: newAppointment.datetime,
    };

    try {
        await addAppointment(user.uid, appointmentData);
        toast({ title: "Appointment Saved" });
    } catch (error) {
        console.error("Error saving appointment:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not save appointment." });
    }
    
    setNewAppointment({ title: "", doctor: "", datetime: "", location: "", notes: "" });
    setOpen(false);
  }

  const handleDeleteAppointment = async () => {
    if (!user || appointmentToDelete === null) return;
    
    try {
        await deleteAppointment(user.uid, appointmentToDelete);
        toast({ title: "Appointment Deleted" });
    } catch (error) {
        console.error("Error deleting appointment:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete appointment." });
    } finally {
        setAppointmentToDelete(null);
    }
  }

  const SkeletonCard = () => (
      <Card>
          <CardHeader>
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
          </CardContent>
      </Card>
  )

  return (
    <div>
       <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold">Appointments</h1>
                  <p className="text-muted-foreground">Track your upcoming medical visits.</p>
                </div>
            </div>
      </div>
      <div className="mb-6 flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Appointment</DialogTitle>
                <DialogDescription>
                  Fill in the details for your new appointment.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input id="title" placeholder="e.g., Annual Check-up" className="col-span-3" value={newAppointment.title} onChange={handleInputChange} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="doctor" className="text-right">
                    Doctor/Facility
                  </Label>
                  <Input id="doctor" placeholder="e.g., Dr. Smith" className="col-span-3" value={newAppointment.doctor} onChange={handleInputChange} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="datetime" className="text-right">
                    Date & Time
                  </Label>
                  <Input id="datetime" type="datetime-local" className="col-span-3" value={newAppointment.datetime} onChange={handleInputChange} />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="location" className="text-right">
                    Location
                  </Label>
                  <Input id="location" placeholder="e.g., General Hospital" className="col-span-3" value={newAppointment.location} onChange={handleInputChange} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">
                    Notes
                  </Label>
                  <Textarea id="notes" placeholder="Optional notes..." className="col-span-3" value={newAppointment.notes} onChange={handleInputChange} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleSaveAppointment}>Save Appointment</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
      </div>


      <AlertDialog onOpenChange={(open) => !open && setAppointmentToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the appointment.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAppointment}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>

        {loading ? (
             <div className="space-y-4">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
             </div>
        ) : appointments.length > 0 ? (
            <div className="space-y-4">
                {appointments.map((appt) => (
                <Card key={appt.id} className="flex flex-col">
                    <CardHeader>
                    <div className="flex items-start justify-between">
                        <div>
                            <CardTitle>{appt.title}</CardTitle>
                            <CardDescription>{appt.doctor}</CardDescription>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-2 -mr-2">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={() => setAppointmentToDelete(appt.id)} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    </CardHeader>
                    <CardContent className="flex-grow">
                    <div className="flex flex-col space-y-3 text-sm text-muted-foreground">
                        <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4 flex-shrink-0" />
                        <span>{appt.time}</span>
                        </div>
                        <div className="flex items-center">
                        <MapPin className="mr-2 h-4 w-4 flex-shrink-0" />
                        <span>{appt.location}</span>
                        </div>
                        <div className="flex items-center">
                            <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
                            <span>Type: {appt.type}</span>
                        </div>
                    </div>
                    </CardContent>
                </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-20">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Upcoming Appointments</h3>
                <p className="mt-1 text-sm text-muted-foreground">Add a new appointment to see it here.</p>
            </div>
        )}
      </AlertDialog>
    </div>
  );
}
