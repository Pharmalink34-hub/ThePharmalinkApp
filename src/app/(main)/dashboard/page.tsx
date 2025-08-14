
"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Lightbulb,
  Newspaper,
  RefreshCcw,
  Search,
  MapPin,
  Bell,
  Home,
  Calendar,
  Users,
  Store,
  Menu,
  User,
  MessageSquare,
  HeartPulse,
  History,
  LogOut,
  CalendarCheck,
  Pill as PillIcon
} from "lucide-react";
import { useEffect, useState, useCallback, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getHealthInsights, GetHealthInsightsOutput } from "@/ai/flows/get-health-insights-flow";
import { signOut } from "firebase/auth";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { HealthWalletIcon, PharmaLinkLogo, ScanPrescriptionIcon } from "@/components/icons";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getUpcomingAppointments, getPrescriptions } from "@/lib/firestore";

type Appointment = {
    id: string;
    title: string;
    doctor: string;
    time: string;
    location: string;
    type: string;
}

type Prescription = {
    id: string;
    medicineName: string;
    dosage: string;
    frequency: string;
    doctorName?: string;
    status?: "Active" | "Completed";
};


export default function Dashboard() {
  const { user, auth } = useAuth();
  const [insights, setInsights] = useState<GetHealthInsightsOutput | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userName, setUserName] = useState("User");
  const router = useRouter();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loadingData, setLoadingData] = useState(true);


  useEffect(() => {
    const storedImage = localStorage.getItem('profileImage');
    if (storedImage) {
      setProfileImage(storedImage);
    }
    if (user?.displayName) {
        setUserName(user.displayName.split(' ')[0]);
    } else {
        const storedProfile = localStorage.getItem('userProfile');
        if (storedProfile) {
            const profile = JSON.parse(storedProfile);
            setUserName(profile.name.split(' ')[0] || "User");
        }
    }
  }, [user]);

  const fetchInsights = useCallback(async (refreshType?: 'all' | 'tip') => {
    if (!user) return;
    if (refreshType === 'all') {
      setLoadingInsights(true);
    }
    if (refreshType === 'tip') {
       setInsights(prev => prev ? { ...prev, healthTip: "..." } : null);
    }
    
    try {
      const result = await getHealthInsights({ userId: user.uid });
       if (refreshType === 'tip') {
        setInsights(prev => prev ? { ...prev, healthTip: result.healthTip } : result);
      } else {
        setInsights(result);
      }
    } catch (error) {
      console.error("Failed to fetch health insights", error);
      // To prevent showing a broken state, we can set some default non-AI content
      setInsights({
        healthTip: "Stay hydrated by drinking plenty of water throughout the day.",
        news: [
          { title: "Study Finds Benefits in Regular Walks", summary: "A new study highlights the cardiovascular benefits of daily walking.", source: "Health Journal" }
        ]
      })
    } finally {
      if (refreshType === 'all') {
        setLoadingInsights(false);
      }
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    
    setLoadingData(true);
    const unsubAppointments = getUpcomingAppointments(user.uid, (userAppointments) => {
        setAppointments(userAppointments.slice(0, 2) as Appointment[]);
        setLoadingData(false);
    });

    const unsubPrescriptions = getPrescriptions(user.uid, (userPrescriptions) => {
        setPrescriptions(userPrescriptions.slice(0, 2) as Prescription[]);
        setLoadingData(false);
    });

    fetchInsights('all');

    return () => {
        unsubAppointments();
        unsubPrescriptions();
    }
  }, [user, fetchInsights]);
  

  const handleRefreshTip = async () => {
     if (!insights) return;
     await fetchInsights('tip');
  }
  
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
  };
  
  const handleLogout = async () => {
      if (!auth) return;
      await signOut(auth);
      localStorage.removeItem('userProfile');
      localStorage.removeItem('profileImage');
      router.push('/login');
  };

  const quickActions = [
    { label: "Scan Prescription", icon: ScanPrescriptionIcon, href: "/prescriptions/scan", color: "bg-pink-100 text-pink-600" },
    { label: "Find Pharmacy", icon: MapPin, href: "/pharmacies", color: "bg-blue-100 text-blue-600" },
    { label: "Health Wallet", icon: HealthWalletIcon, href: "/health-record", color: "bg-orange-100 text-orange-600" },
    { label: "Alerts", icon: Bell, href: "/notifications", color: "bg-green-100 text-green-600" },
  ];

  const moreNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/prescriptions", label: "Prescriptions", icon: PillIcon },
    { href: "/appointments", label: "Appointments", icon: Calendar },
    { href: "/reservations", label: "Reservations", icon: History },
    { href: "/pharmacies", label: "Pharmacies", icon: Store },
    { href: "/health-record", label: "Health Record", icon: HeartPulse },
    { href: "/contacts", label: "Contacts", icon: Users },
    { href: "/notifications", label: "Notifications", icon: Bell },
    { href: "/support", label: "Support", icon: MessageSquare },
    { href: "/profile", label: "Profile", icon: User },
  ];
  
  const pathname = usePathname();

  const NavLink = ({ href, label, icon: Icon }: { href: string; label:string; icon: React.ElementType }) => {
    const isActive = pathname === href;
    return (
    <Link
      href={href}
      className={cn(
        "flex flex-row justify-start items-center gap-3 rounded-lg p-3 text-base font-medium text-muted-foreground hover:text-primary",
        isActive && "bg-muted text-primary"
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="text-base">{label}</span>
    </Link>
  )};


  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-primary text-primary-foreground px-4 md:px-6 pt-4 pb-12 rounded-b-[3rem] -mx-4 md:-mx-6 mt-[-1rem]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary-foreground/50">
              <AvatarImage src={profileImage || user?.photoURL || "https://i.imgur.com/sY7zayi.png"} alt={userName} data-ai-hint="person portrait" />
              <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold">Hi, {userName}</h1>
              <p className="text-sm opacity-90">Welcome to Pharmalink</p>
            </div>
          </div>
           <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 text-primary-foreground hover:bg-primary-foreground/10">
                <Link href="/notifications">
                  <Bell className="h-5 w-5" />
                  <span className="sr-only">Notifications</span>
                </Link>
            </Button>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-primary-foreground hover:bg-primary-foreground/10">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">More</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[280px] flex flex-col p-0">
                    <SheetHeader className="p-6 pb-4 text-left border-b">
                       <SheetTitle>
                         <Link
                          href="/dashboard"
                          className="flex items-center gap-2 text-lg font-semibold"
                          >
                          <PharmaLinkLogo className="h-6 w-6 text-primary" />
                          <span>PharmaLink</span>
                          </Link>
                       </SheetTitle>
                    </SheetHeader>
                     <ScrollArea className="flex-1">
                        <nav className="grid gap-2 text-lg font-medium p-6">
                            {moreNavItems.map(item => <NavLink key={item.href} {...item} />)}
                        </nav>
                     </ScrollArea>
                    <div className="mt-auto p-6 border-t">
                        <Button variant="outline" className="w-full" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
        </div>
      </header>

      <div className="px-4 md:px-6 -mt-10">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search Medicine & Pharmacies" 
              className="pl-10 h-12 rounded-full shadow-md bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>
      </div>
      
      <div className="px-4 md:px-6 space-y-6 mt-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Health Tip of the Day</CardTitle>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleRefreshTip}>
                <RefreshCcw className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingInsights && !insights ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <p className="text-muted-foreground">{insights?.healthTip}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Health News</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loadingInsights && !insights ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                {insights?.news.map((item, index) => (
                  <div key={index}>
                    <h4 className="font-semibold">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {item.summary}{" "}
                      <span className="text-xs font-medium text-primary/80">({item.source})</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>


      <div className="px-4 md:px-6 mt-6">
        <div className="grid grid-cols-4 gap-4 text-center">
            {quickActions.map((action) => (
                <Link href={action.href} key={action.label}>
                    <div className="flex flex-col items-center gap-2">
                        <div className={`flex items-center justify-center h-16 w-16 rounded-full ${action.color}`}>
                           <action.icon className="h-8 w-8" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
                    </div>
                </Link>
            ))}
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-4 mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>
                Your next scheduled medical visits.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/appointments">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4">
             {loadingData ? (
              <>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-lg" />
                      <div className="space-y-2">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-4 w-32" />
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                </div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-lg" />
                      <div className="space-y-2">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-4 w-32" />
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                </div>
              </>
            ) : appointments.length > 0 ? (
                appointments.map(appt => {
                    const timeParts = appt.time.split(' at ');
                    return (
                        <div key={appt.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <CalendarCheck className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="font-semibold">{appt.title}</p>
                                <p className="text-sm text-muted-foreground">{appt.doctor}</p>
                            </div>
                            </div>
                            <div className="text-right">
                            <p className="font-medium">{timeParts[0]}</p>
                            <p className="text-sm text-muted-foreground">{timeParts[1]}</p>
                            </div>
                        </div>
                    );
                })
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming appointments.</p>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Recent Prescriptions</CardTitle>
              <CardDescription>
                An overview of your most recently added medications.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/prescriptions">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
             {loadingData ? (
                 <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                 </div>
             ) : (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead className="hidden md:table-cell">Prescribed By</TableHead>
                    <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {prescriptions.length > 0 ? (
                        prescriptions.map(p => (
                            <TableRow key={p.id}>
                                <TableCell>
                                    <div className="font-medium">{p.medicineName}</div>
                                </TableCell>
                                <TableCell>{p.dosage}</TableCell>
                                <TableCell className="hidden md:table-cell">{p.doctorName || 'N/A'}</TableCell>
                                <TableCell><Badge variant="outline">{p.status || 'Active'}</Badge></TableCell>
                            </TableRow>
                        ))
                    ) : (
                         <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                                No prescriptions found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    
