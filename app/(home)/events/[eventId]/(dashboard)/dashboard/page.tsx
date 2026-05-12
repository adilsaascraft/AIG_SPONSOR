"use client";

import useSWR from "swr";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { fetcher } from "@/lib/fetcher";

import {
 Card,
 CardContent,
 CardHeader,
 CardTitle,
 CardDescription,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
 Building2,
 Users,
 FileText,
 MapPin,
 CheckCircle2,
 Loader2,
} from "lucide-react";
import BarChartInteractive from "@/components/BarChart";
import ChartPieDonutText from '@/components/PieChart'

import {
  ClipboardList,
  UserPlus,
  Hotel,
  BedDouble,
  ArrowLeftRight,
  Plane,
  Bus,
  Headset,
} from "lucide-react";

const quickLinks = [
  {
    label: "Registration Summary",
    path: "registration/summary",
    icon: ClipboardList,
  },

  {
    label: "Add Registration",
    path: "registration/add-registrations",
    icon: UserPlus,
  },

  {
    label: "Accomodation Summary",
    path: "accomodation/summary",
    icon: Hotel,
  },

  {
    label: "Add Accomodation",
    path: "accomodation/add-accomodations",
    icon: BedDouble,
  },

  {
    label: "Transfered Accomodations",
    path: "accomodation/transfered-accomodations",
    icon: ArrowLeftRight,
  },

  {
    label: "Allotted Hotels",
    path: "accomodation/allotted-hotels",
    icon: Building2,
  },

  {
    label: "Travel Summary",
    path: "travel/summary",
    icon: Plane,
  },

  {
    label: "All Travels",
    path: "travel/all-travels",
    icon: Bus,
  },

  {
    label: "Transfered Travels",
    path: "travel/transfered-travels",
    icon: ArrowLeftRight,
  },

  {
    label: "Travel Desk Support",
    path: "travel/travel-desk-support",
    icon: Headset,
  },
];

export default function BoothPage() {
 const params = useParams();
 const eventId = params?.eventId as string;

 const { data, isLoading, error } = useSWR(
  eventId
   ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/my-booth`
   : null,
  fetcher,
  {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  }
 );

 const boothData = useMemo(() => data?.data ?? null, [data]);

 const booth = boothData?.sponsorBoothId;


 // -----------------------------
// LOADING STATE
// -----------------------------
if (!eventId) {
  return null;
}

if (isLoading && !data && !error) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-3"
      >
        <Loader2 className="h-10 w-10 animate-spin text-sky-700" />

        <p className="text-sm text-muted-foreground">
          Loading booth details...
        </p>
      </motion.div>
    </div>
  );
}

 // -----------------------------
 // EMPTY STATE
 // -----------------------------
 {!booth && (
  <div className="mb-6">
    <Card className="border-dashed bg-red-50">
      <CardContent className="py-6 flex items-center gap-3">
        <Building2 className="h-6 w-6 text-red-500" />

        <div>
          <h2 className="font-semibold text-red-700">
            No Booth Assigned
          </h2>

          <p className="text-sm text-red-500">
            Your booth assignment has not been created yet.
          </p>
        </div>
      </CardContent>
    </Card>
  </div>
)}

 return (
  <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 via-white to-sky-50 min-h-screen">

   {/* PAGE HEADER */}
   <motion.div
    initial={{ opacity: 0, y: -15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="flex items-center justify-between"
   >
    <div>
     <h1 className="text-3xl font-bold tracking-tight">
      My Booth
     </h1>

     <p className="text-muted-foreground mt-1">
      View your booth allocation and assigned sponsors
     </p>
    </div>

    <Badge className="bg-sky-700 hover:bg-sky-800 text-white px-4 py-1 text-sm">
     {booth?.status || "N/A"}
    </Badge>
   </motion.div>

   {/* MAIN GRID */}
   <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

    {/* LEFT SECTION */}
    <motion.div
     initial={{ opacity: 0, x: -15 }}
     animate={{ opacity: 1, x: 0 }}
     transition={{ duration: 0.4 }}
     className="xl:col-span-2"
    >
     <Card className="p-0 border-0 shadow-lg rounded-3xl overflow-hidden">
      <div className="bg-gradient-to-r from-sky-700 to-sky-900 p-6 text-white">
       <div className="flex items-start justify-between">
        <div>
         <p className="text-sm text-sky-100">
          Booth Name / Number
         </p>

         <h2 className="text-4xl font-bold mt-1">
          {booth?.booth || "N/A"}
         </h2>

         <p className="mt-2 text-sky-100">
          <span className="font-bold text-gray-200">Stall Type:</span> {booth?.stallType || "N/A"}
         </p>
        </div>

        <div className="bg-white/10 p-4 rounded-2xl backdrop-blur">
         <Building2 className="h-10 w-10" />
        </div>
       </div>
      </div>

      <CardContent className="p-6">

       {/* INFO GRID */}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="rounded-2xl border p-4 bg-slate-50">
         <div className="flex items-center gap-3 mb-2">
          <MapPin className="h-5 w-5 text-sky-700" />

          <p className="text-sm font-medium">
           Hall
          </p>
         </div>

         <p className="text-lg font-semibold">
          {booth?.hallId?.hallName || "N/A"}
         </p>
        </div>

        <div className="rounded-2xl border p-4 bg-slate-50">
         <div className="flex items-center gap-3 mb-2">
          <CheckCircle2 className="h-5 w-5 text-green-600" />

          <p className="text-sm font-medium">
           Status
          </p>
         </div>

         <p className="text-lg font-semibold">
          {booth?.status || "N/A"}
         </p>
        </div>
       </div>

       {/* DOCUMENT */}
       {booth?.boothImageUpload && (
        <motion.div
         whileHover={{ scale: 1.01 }}
         className="mt-6"
        >
         <a
          href={booth.boothImageUpload}
          target="_blank"
          rel="noopener noreferrer"
         >
          <Button
           className="w-full h-12 rounded-2xl bg-sky-700 hover:bg-sky-800"
          >
           <FileText className="mr-2 h-4 w-4" />

           View Floor Plan
          </Button>
         </a>
        </motion.div>
       )}
      </CardContent>
     </Card>
    </motion.div>

    {/* RIGHT SECTION */}
    <motion.div
     initial={{ opacity: 0, x: 15 }}
     animate={{ opacity: 1, x: 0 }}
     transition={{ duration: 0.4 }}
    >
     <Card className="border-0 shadow-lg rounded-3xl h-full">
      <CardHeader>
       <div className="flex items-center gap-3">
        <div className="bg-sky-100 p-3 rounded-2xl">
         <Users className="h-5 w-5 text-sky-700" />
        </div>

        <div>
         <CardTitle>
          Assigned Sponsors
         </CardTitle>

         <CardDescription>
          Sponsors allocated to this booth
         </CardDescription>
        </div>
       </div>
      </CardHeader>

      <CardContent className="space-y-4">

       {boothData?.sponsorId?.length ? (
        boothData.sponsorId.map((s: any, index: number) => (
         <motion.div
          key={s._id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md transition-all"
         >
          <div className="flex items-start justify-between gap-3">
           <div>
            <h3 className="font-semibold text-base">
             {s?.sponsorName}
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
             {s?.contactPersonName}
            </p>
           </div>

           <Badge variant="secondary">
            Sponsor
           </Badge>
          </div>

          <div className="mt-4 space-y-1 text-sm text-muted-foreground">
           <p>{s?.email}</p>
           <p>{s?.mobile}</p>
          </div>
         </motion.div>
        ))
       ) : (
        <div className="text-center py-10">
         <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />

         <p className="text-sm text-muted-foreground">
          No sponsors assigned
         </p>
        </div>
       )}
      </CardContent>
     </Card>
    </motion.div>
   </div>
  

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

  {/* Quick Actions */}
  <Card className="shadow-sm border-0 rounded-2xl h-full">
    <CardHeader className="pb-3">
      <CardTitle className="text-base font-semibold">
        Quick Actions
      </CardTitle>
    </CardHeader>

    <CardContent>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

        {quickLinks.map(({ label, path, icon: Icon }) => (
          <Link
            key={label}
            href={path}
            className="flex items-center gap-2 rounded-xl border bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800 transition-all hover:bg-sky-100 hover:shadow-sm"
          >
            <Icon className="h-4 w-4 shrink-0" />

            <span className="text-left">
              {label}
            </span>
          </Link>
        ))}

      </div>
    </CardContent>
  </Card>

  {/* Registration Trend */}
  <div>
    <BarChartInteractive />
  </div>

  {/* Pie Chart */}
  <div>
    <ChartPieDonutText />
  </div>

</div>
  </div>
 );
}