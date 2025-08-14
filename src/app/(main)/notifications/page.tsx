
"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Pill, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

const initialNotifications = [
    { 
        id: 1, 
        type: "refill",
        title: "Refill Reminder: Lisinopril", 
        description: "Your prescription for Lisinopril is running low. You have 3 days left.",
        time: "2 hours ago",
    },
    { 
        id: 2, 
        type: "dosage",
        title: "Dosage Time: Metformin", 
        description: "It's time to take your 500mg dose of Metformin.",
        time: "5 hours ago",
    },
    { 
        id: 3, 
        type: "refill",
        title: "Refill Reminder: Atorvastatin", 
        description: "Your Atorvastatin prescription is ready for refill at CVS Pharmacy.",
        time: "1 day ago",
    },
    { 
        id: 4, 
        type: "dosage",
        title: "Dosage Time: Albuterol", 
        description: "Reminder: Use your Albuterol inhaler as needed for symptoms.",
        time: "2 days ago",
    },
];

const notificationIcons = {
    refill: <RefreshCw className="h-6 w-6 text-blue-500" />,
    dosage: <Pill className="h-6 w-6 text-green-500" />,
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initialNotifications);

  const handleDismiss = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleMarkAllAsRead = () => {
    setNotifications([]);
  };

  return (
    <div>
        <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
            </Button>
             <div>
                <h1 className="text-2xl font-bold">Notifications</h1>
                <p className="text-muted-foreground">Your recent health alerts and reminders.</p>
            </div>
        </div>

        <div className="mb-6 flex justify-end">
             <Button variant="outline" size="sm" onClick={handleMarkAllAsRead}>Mark all as read</Button>
        </div>


        <div className="space-y-4">
            {notifications.map((notification) => (
                <Card key={notification.id} className="overflow-hidden">
                    <CardHeader className="p-4">
                         <div className="flex items-start gap-4">
                            <div className="pt-1">
                                {notificationIcons[notification.type as keyof typeof notificationIcons]}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base">{notification.title}</CardTitle>
                                    <Badge variant="secondary" className="whitespace-nowrap">{notification.time}</Badge>
                                </div>
                                <CardDescription className="pt-1">{notification.description}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="flex justify-end gap-2">
                            {notification.type === 'refill' && (
                                <Button asChild>
                                    <Link href="/prescriptions/new">Request Refill</Link>
                                </Button>
                            )}
                             {notification.type === 'dosage' && <Button onClick={() => handleDismiss(notification.id)}>Mark as Taken</Button>}
                            <Button variant="ghost" onClick={() => handleDismiss(notification.id)}>Dismiss</Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
        {notifications.length === 0 && (
            <div className="text-center py-20">
                <Bell className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No New Notifications</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    You're all caught up. We'll let you know when there's something new.
                </p>
            </div>
        )}
    </div>
  );
}
