"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { FaPlane } from "react-icons/fa";

type Travel = {
  id: number;
  traveler: string;
  role: string;
  from: string;
  to: string;
  departure: string;
  return: string;
  mode: string;
  status: "Booked" | "Pending" | "Completed" | "Cancelled";
};

// ✅ Mock Data
const initialTravels: Travel[] = [
  {
    id: 1,
    traveler: "Dr. Sharma",
    role: "Speaker",
    from: "Hyderabad",
    to: "Delhi",
    departure: "2025-09-02",
    return: "2025-09-05",
    mode: "Flight",
    status: "Booked",
  },
  {
    id: 2,
    traveler: "Mr. Kumar",
    role: "Guest",
    from: "Mumbai",
    to: "Hyderabad",
    departure: "2025-09-03",
    return: "2025-09-04",
    mode: "Train",
    status: "Pending",
  },
];

// ✅ Mock Activity Feed
const activities = [
  "✈️ Flight booked for Dr. Sharma (Hyderabad → Delhi)",
  "🚆 Train allocated for Mr. Kumar (Mumbai → Hyderabad)",
  "❌ Travel cancelled for Ms. Priya",
  "✅ Travel completed for Mr. Rajesh",
];

export default function TravelQuotaPage() {
  const [travels, setTravels] = useState<Travel[]>(initialTravels);
  const totalQuota = 20;
  const usedQuota = travels.length;
  const remainingQuota = totalQuota - usedQuota;

  // Form state
  const [newTravel, setNewTravel] = useState<Partial<Travel>>({});

  const handleAddTravel = () => {
    if (!newTravel.traveler || !newTravel.from || !newTravel.to) return;

    setTravels((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        traveler: newTravel.traveler,
        role: newTravel.role || "Guest",
        from: newTravel.from,
        to: newTravel.to,
        departure: newTravel.departure || "",
        return: newTravel.return || "",
        mode: newTravel.mode || "Flight",
        status: "Pending",
      } as Travel,
    ]);

    setNewTravel({});
  };

  return (
    <div className="p-6 space-y-6">
      {/* Summary */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FaPlane className="text-sky-600" /> Travel Quota
          </CardTitle>
          <span className="text-sm text-gray-500">Total: {totalQuota}</span>
        </CardHeader>
        <CardContent>
          <div className="text-lg font-semibold">
            Used: {usedQuota} / Remaining: {remainingQuota}
          </div>
          <Progress value={(usedQuota / totalQuota) * 100} className="h-2 mt-2" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Travel Table */}
        <Card className="lg:col-span-2 rounded-2xl shadow-md">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Allocated Travels</CardTitle>
            <Dialog>
              <DialogTrigger asChild>
                <Button>+ Add Travel</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add New Travel</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Traveler Name</Label>
                    <Input
                      value={newTravel.traveler || ""}
                      onChange={(e) => setNewTravel({ ...newTravel, traveler: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={newTravel.role || ""}
                      onChange={(e) => setNewTravel({ ...newTravel, role: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>From</Label>
                      <Input
                        value={newTravel.from || ""}
                        onChange={(e) => setNewTravel({ ...newTravel, from: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>To</Label>
                      <Input
                        value={newTravel.to || ""}
                        onChange={(e) => setNewTravel({ ...newTravel, to: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Departure</Label>
                      <Input
                        type="date"
                        value={newTravel.departure || ""}
                        onChange={(e) => setNewTravel({ ...newTravel, departure: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Return</Label>
                      <Input
                        type="date"
                        value={newTravel.return || ""}
                        onChange={(e) => setNewTravel({ ...newTravel, return: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Mode</Label>
                    <Input
                      value={newTravel.mode || ""}
                      onChange={(e) => setNewTravel({ ...newTravel, mode: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Notes</Label>
                    <Textarea />
                  </div>
                  <Button onClick={handleAddTravel} className="w-full">
                    Save Travel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Traveler</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>From → To</TableHead>
                  <TableHead>Departure</TableHead>
                  <TableHead>Return</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {travels.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>{t.traveler}</TableCell>
                    <TableCell>{t.role}</TableCell>
                    <TableCell>
                      {t.from} → {t.to}
                    </TableCell>
                    <TableCell>{t.departure}</TableCell>
                    <TableCell>{t.return}</TableCell>
                    <TableCell>{t.mode}</TableCell>
                    <TableCell>{t.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              {activities.map((a, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="border-b pb-2"
                >
                  {a}
                </motion.li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
