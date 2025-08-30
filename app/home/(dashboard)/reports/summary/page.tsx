"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

// Example sponsor data (should come from API)
const sponsorData = {
  package: "Gold",
  amountPaid: 25000,
  quotas: {
    registrations: { used: 8, total: 10 },
    accommodations: { used: 4, total: 5 },
    travel: { used: 2, total: 3 },
  },
  attendees: [
    { name: "John Doe", email: "john@example.com", ticket: "Full Pass", accommodation: "Yes", travel: "Yes" },
    { name: "Jane Smith", email: "jane@example.com", ticket: "Day Pass", accommodation: "No", travel: "No" },
  ],
};

export default function SponsorReportsPage() {
  const quotaData = [
    { name: "Registrations", used: sponsorData.quotas.registrations.used, total: sponsorData.quotas.registrations.total },
    { name: "Accommodations", used: sponsorData.quotas.accommodations.used, total: sponsorData.quotas.accommodations.total },
    { name: "Travel", used: sponsorData.quotas.travel.used, total: sponsorData.quotas.travel.total },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Sponsorship Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader><CardTitle>Package</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">{sponsorData.package}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Amount Paid</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">₹{sponsorData.amountPaid}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Quota Status</CardTitle></CardHeader>
          <CardContent>
            {Object.entries(sponsorData.quotas).map(([key, { used, total }]) => (
              <div key={key} className="mb-2">
                <p className="text-sm capitalize">{key}: {used}/{total}</p>
                <Progress value={(used / total) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quota Usage Chart */}
      <Card>
        <CardHeader><CardTitle>Quota Usage</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={quotaData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="used" fill="#4CAF50" />
              <Bar dataKey="total" fill="#ccc" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Attendee Report */}
      <Card>
        <CardHeader className="flex justify-between">
          <CardTitle>Attendees Registered</CardTitle>
          <Button>Export Report</Button>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Email</th>
                <th className="p-2 border">Ticket</th>
                <th className="p-2 border">Accommodation</th>
                <th className="p-2 border">Travel</th>
              </tr>
            </thead>
            <tbody>
              {sponsorData.attendees.map((a, i) => (
                <tr key={i}>
                  <td className="p-2 border">{a.name}</td>
                  <td className="p-2 border">{a.email}</td>
                  <td className="p-2 border">{a.ticket}</td>
                  <td className="p-2 border">{a.accommodation}</td>
                  <td className="p-2 border">{a.travel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
