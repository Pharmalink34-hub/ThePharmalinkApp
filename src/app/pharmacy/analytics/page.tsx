
"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--chart-1))",
  },
  mobile: {
    label: "Mobile",
    color: "hsl(var(--chart-2))",
  },
}

export default function AnalyticsPage() {
    return (
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <div className="grid gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Analytics</CardTitle>
                        <CardDescription>An overview of your pharmacy's performance.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle>Sales Over Time</CardTitle>
                        <CardDescription>January - June 2024</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                            <BarChart accessibilityLayer data={chartData}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                dataKey="month"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                                tickFormatter={(value) => value.slice(0, 3)}
                                />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                                <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Top Selling Products</CardTitle>
                         <CardDescription>Your most popular medications this month.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ul className="space-y-2 text-sm">
                            <li className="flex justify-between"><span>Lisinopril 10mg</span> <strong>120 units</strong></li>
                            <li className="flex justify-between"><span>Atorvastatin 20mg</span> <strong>98 units</strong></li>
                            <li className="flex justify-between"><span>Metformin 500mg</span> <strong>75 units</strong></li>
                            <li className="flex justify-between"><span>Amoxicillin</span> <strong>60 units</strong></li>
                            <li className="flex justify-between"><span>Albuterol Inhaler</span> <strong>45 units</strong></li>
                       </ul>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Revenue by Source</CardTitle>
                        <CardDescription>Breakdown of revenue from different channels.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                            <BarChart accessibilityLayer data={chartData} layout="vertical">
                                <CartesianGrid horizontal={false} />
                                <XAxis type="number" dataKey="desktop" hide />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="desktop" layout="vertical" fill="var(--color-desktop)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}
