"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "../ui/skeleton";

type User = {
  name: string;
  id: string;
};

type Booking = {
  id: string;
  guestName: string;
  checkIn: string;
  checkOut:string;
  status: "Confirmed" | "Pending" | "Cancelled";
};

const mockBookings: Booking[] = [
  { id: "BK1001", guestName: "Alice Johnson", checkIn: "2024-08-15", checkOut: "2024-08-18", status: "Confirmed" },
  { id: "BK1002", guestName: "Bob Williams", checkIn: "2024-08-16", checkOut: "2024-08-20", status: "Confirmed" },
  { id: "BK1003", guestName: "Charlie Brown", checkIn: "2024-08-22", checkOut: "2024-08-25", status: "Pending" },
  { id: "BK1004", guestName: "Diana Miller", checkIn: "2024-09-01", checkOut: "2024-09-05", status: "Confirmed" },
  { id: "BK1005", guestName: "Ethan Davis", checkIn: "2024-09-10", checkOut: "2024-09-12", status: "Cancelled" },
];


export function DashboardClient() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      router.replace("/login");
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading || !user) {
    return (
        <div>
            <Skeleton className="h-8 w-1/4 mb-6" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/3 mb-2" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Welcome, {user.name}</h1>
        <p className="text-muted-foreground">Here's what's happening at your hotel. (ID: {user.id})</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking ID</TableHead>
                <TableHead>Guest Name</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Check-out</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.id}</TableCell>
                  <TableCell>{booking.guestName}</TableCell>
                  <TableCell>{booking.checkIn}</TableCell>
                  <TableCell>{booking.checkOut}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={
                        booking.status === 'Confirmed' ? 'default' : booking.status === 'Cancelled' ? 'destructive' : 'secondary'
                    } className={booking.status === 'Confirmed' ? 'bg-green-500/80' : ''}>
                        {booking.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
