"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plane, CheckCircle, Clock } from "lucide-react";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// --------------------
// Count-Up Animation Hook
// --------------------
function useCountUp(value: number, duration = 800) {
 const [displayValue, setDisplayValue] = useState(0);

 useEffect(() => {
  let start = 0;
  const end = value;
  const increment = end / (duration / 16);

  const timer = setInterval(() => {
   start += increment;
   if (start >= end) {
    setDisplayValue(end);
    clearInterval(timer);
   } else {
    setDisplayValue(Math.floor(start));
   }
  }, 16);

  return () => clearInterval(timer);
 }, [value, duration]);

 return displayValue;
}

export default function TravelSummaryCard() {
 const { eventId } = useParams();

 const [data, setData] = useState<any>(null);
 const [loading, setLoading] = useState(true);

 // ---------------------------
 // Fetch Travel Summary API
 // ---------------------------
 const loadSummary = async () => {
  try {
   const token = localStorage.getItem("token");
   setLoading(true);

   const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/travel-quota-summary`,
    {
     headers: { Authorization: token ? `Bearer ${token}` : "" },
    }
   );

   const result = await res.json();

   if (!res.ok || !result.success) {
    toast.error(result.message || "Failed to load travel summary");
    return;
   }

   setData(result.data);
  } catch (error) {
   console.error("Travel summary error:", error);
   toast.error("Server error while fetching summary.");
  } finally {
   setLoading(false);
  }
 };

 useEffect(() => {
  if (eventId) loadSummary();
 }, [eventId]);

 // ---------------------------
 // Animated Values
 // ---------------------------
 const totalQuota = useCountUp(data?.totalQuota || 0);
 const usedTravel = useCountUp(data?.usedTravel || 0);
 const remaining = useCountUp(data?.remainingQuota || 0);

 // ---------------------------
 // Progress
 // ---------------------------
 const progress =
  data?.totalQuota > 0
   ? Math.round((data.usedTravel / data.totalQuota) * 100)
   : 0;

 const startDateTime = data?.startDateTime
  ? getIndianFormattedDate(new Date(data.startDateTime))
  : "-";

 const endDateTime = data?.endDateTime
  ? getIndianFormattedDate(new Date(data.endDateTime))
  : "-";

 return (
  <div className="flex flex-col gap-4 py-4">
   <div className="grid auto-rows-min gap-6 md:grid-cols-3">

    {/* -------- TOTAL QUOTA -------- */}
    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-sm hover:shadow-md transition">
     <CardHeader className="text-center">
      <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
       <Plane className="w-5 h-5 text-blue-600" />
       Total Travel Quota
      </CardTitle>
     </CardHeader>

     <CardContent className="text-center pb-6">
      {loading ? (
       <Skeleton className="h-7 w-24 mx-auto" />
      ) : (
       <p className="text-3xl font-bold text-gray-900">{totalQuota}</p>
      )}

      <p className="text-sm text-gray-600 mt-3">
       Starts From <strong>{startDateTime}</strong>
      </p>
     </CardContent>
    </Card>

    {/* -------- USED -------- */}
    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-sm hover:shadow-md transition">
     <CardHeader className="text-center">
      <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
       <CheckCircle className="w-5 h-5 text-green-600" />
       Travel Quota Used
      </CardTitle>
     </CardHeader>

     <CardContent className="text-center pb-6">
      {loading ? (
       <Skeleton className="h-7 w-24 mx-auto" />
      ) : (
       <p className="text-3xl font-bold text-gray-900">{usedTravel}</p>
      )}

      {/* Consistent Footer (same as other cards) */}
      <p className="text-sm text-gray-600 mt-3">
       Updated: <strong>{getIndianFormattedDate()}</strong>
      </p>

      {/* Status Badge (Premium UI) */}
      {!loading && data?.status && (
       <div className="mt-2">
        <span
         className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${data.status === "Active"
           ? "bg-green-100 text-green-700"
           : data.status === "Expired"
            ? "bg-red-100 text-red-700"
            : "bg-gray-100 text-gray-700"
          }`}
        >
         {data.status}
        </span>
       </div>
      )}
     </CardContent>
    </Card>

    {/* -------- REMAINING -------- */}
    <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-sm hover:shadow-md transition">
     <CardHeader className="text-center">
      <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
       <Clock className="w-5 h-5 text-yellow-600" />
       Remaining Travel Quota
      </CardTitle>
     </CardHeader>

     <CardContent className="text-center pb-6">
      {loading ? (
       <Skeleton className="h-7 w-24 mx-auto" />
      ) : (
       <p className="text-3xl font-bold text-gray-900">{remaining}</p>
      )}

      <p className="text-sm text-gray-600 mt-3">
       Valid Till <strong>{endDateTime}</strong>
      </p>

      {/* Progress */}
      {!loading && (
       <div className="mt-4">
        <div className="w-full bg-gray-300 rounded-full h-3">
         <div
          className="bg-yellow-500 h-3 rounded-full transition-all"
          style={{ width: `${progress}%` }}
         />
        </div>

        <p className="text-xs text-gray-700 mt-1">
         {progress}% quota used
        </p>
       </div>
      )}
     </CardContent>
    </Card>
   </div>
  </div>
 );
}