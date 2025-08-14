
"use client";

import Link from "next/link";
import { BarChart, Bell, Home, Package, Receipt, Settings, Users } from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PharmacyDashboard() {
  return (
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Revenue
                </CardTitle>
                <span className="text-muted-foreground">$</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$45,231.89</div>
                <p className="text-xs text-muted-foreground">
                  +20.1% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  New Reservations
                </CardTitle>
                <Users className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+23</div>
                <p className="text-xs text-muted-foreground">
                  +12.2% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New Orders</CardTitle>
                <Receipt className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+12</div>
                <p className="text-xs text-muted-foreground">
                  +19% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Inventory Alerts
                </CardTitle>
                <Bell className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-muted-foreground">
                  Items running low on stock
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Recent Reservations</CardTitle>
                  <CardDescription>
                    New reservations made by PharmaLink users.
                  </CardDescription>
                </div>
                <Button asChild size="sm" className="ml-auto gap-1">
                  <Link href="/pharmacy/orders">
                    View All
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>
                        Medication
                      </TableHead>
                      <TableHead>
                        Status
                      </TableHead>
                      <TableHead>
                        Date
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Liam Johnson</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          liam@example.com
                        </div>
                      </TableCell>
                      <TableCell>
                        Lisinopril 10mg
                      </TableCell>
                      <TableCell>
                        <Badge className="text-xs" variant="outline">
                          Pending
                        </Badge>
                      </TableCell>
                      <TableCell>
                        2023-06-23
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Olivia Smith</div>
                          <div className="hidden text-sm text-muted-foreground md:inline">
                          olivia@example.com
                        </div>
                      </TableCell>
                      <TableCell>
                        Metformin 500mg
                      </TableCell>
                       <TableCell>
                        <Badge className="text-xs" variant="outline">
                          Pending
                        </Badge>
                      </TableCell>
                      <TableCell>
                        2023-06-24
                      </TableCell>
                    </TableRow>
                    <TableRow>
                       <TableCell>
                        <div className="font-medium">Noah Williams</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          noah@example.com
                        </div>
                      </TableCell>
                      <TableCell>
                        Atorvastatin 20mg
                      </TableCell>
                      <TableCell>
                        <Badge className="text-xs" variant="default">
                          Picked Up
                        </Badge>
                      </TableCell>
                       <TableCell>
                        2023-06-25
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Inventory Summary</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-8">
                <div className="flex items-center gap-4">
                  <BarChart className="h-6 w-6 text-muted-foreground" />
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">
                      Total Items
                    </p>
                    <p className="text-sm text-muted-foreground">
                      1,204 unique medications
                    </p>
                  </div>
                  <div className="ml-auto font-medium">1.2k</div>
                </div>
                <div className="flex items-center gap-4">
                  <Bell className="h-6 w-6 text-muted-foreground" />
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">
                      Low Stock
                    </p>
                    <p className="text-sm text-muted-foreground">
                      5 items need restocking
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-destructive">5</div>
                </div>
                 <div className="flex items-center gap-4">
                  <Package className="h-6 w-6 text-muted-foreground" />
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">
                      Out of Stock
                    </p>
                    <p className="text-sm text-muted-foreground">
                      2 items are out of stock
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-destructive">2</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
  );
}
