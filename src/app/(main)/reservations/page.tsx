
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pill, MapPin, History, BadgeCheck, BadgeX, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Reservation } from "@/lib/reservations";
import { getAllReservations } from "@/lib/firestore";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReservationsListPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [activeReservations, setActiveReservations] = useState<Reservation[]>([]);
    const [pastReservations, setPastReservations] = useState<Reservation[]>([]);
    const router = useRouter();

    useEffect(() => {
        if (!user) return;
        const unsubscribe = getAllReservations(user.uid, (allReservations) => {
            const now = new Date();
            
            const active = allReservations.filter(r => r.expiresAt > now);
            const past = allReservations.filter(r => r.expiresAt <= now);
            
            setActiveReservations(active);
            setPastReservations(past);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [user]);

    const ReservationCard = ({ reservation }: { reservation: Reservation }) => {
        const isExpired = new Date() > reservation.expiresAt;

        return (
            <Link href={`/reservations/${reservation.id}`} passHref>
                <Card className="hover:bg-muted/50 cursor-pointer transition-colors">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                             <div className="flex-1">
                                <CardTitle className="text-lg">{reservation.prescription.medicineName}</CardTitle>
                                <CardDescription>{reservation.pharmacy.name}</CardDescription>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-1">
                                {isExpired ? <BadgeX className="h-4 w-4 text-destructive" /> : <BadgeCheck className="h-4 w-4 text-green-600" />}
                                <span className={isExpired ? 'text-destructive' : 'text-green-600'}>
                                    {isExpired ? 'Expired' : 'Active'}
                                </span>
                            </div>
                            <Badge variant="secondary">
                                {format(reservation.createdAt, "MMM d, yyyy")}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </Link>
        )
    }
    
    const SkeletonReservationCard = () => (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-1" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
                 <Skeleton className="h-5 w-1/3" />
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">My Reservations</h1>
                    <p className="text-muted-foreground">View your active and past reservations.</p>
                </div>
            </div>

            <div className="space-y-4">
                 <div>
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-2">
                        Active
                    </h2>
                    <Separator />
                </div>
                {loading ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        <SkeletonReservationCard />
                        <SkeletonReservationCard />
                    </div>
                ) : activeReservations.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {activeReservations.map(r => <ReservationCard key={r.id} reservation={r} />)}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-4">You have no active reservations.</p>
                )}
            </div>

            <div className="space-y-4">
                <div>
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-2">
                        <History className="h-5 w-5" /> Past
                    </h2>
                    <Separator />
                </div>
                 {loading ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        <SkeletonReservationCard />
                    </div>
                ) : pastReservations.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {pastReservations.map(r => <ReservationCard key={r.id} reservation={r} />)}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-4">You have no past reservations.</p>
                )}
            </div>
        </div>
    );
}
