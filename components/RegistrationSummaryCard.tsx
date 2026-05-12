"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Users, ClipboardCheck, Clock } from "lucide-react";
import { getIndianFormattedDate} from "@/lib/formatIndianDate";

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

export default function RegistrationSummaryCard() {
  const { eventId } = useParams();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ---------------------------
  // Fetch Quota Summary API
  // ---------------------------
  const loadSummary = async () => {
    try {
      const token = localStorage.getItem("token");
      setLoading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/quota-summary`,
        {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        toast.error(result.message || "Failed to load summary");
        return;
      }

      setData(result.data);
    } catch (error) {
      console.error("Quota summary error:", error);
      toast.error("Server error while fetching summary.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) loadSummary();
  }, [eventId]);

  // ---------------------------
  // Animated Numbers
  // ---------------------------
  const totalQuota = useCountUp(data?.totalQuota || 0);
  const approved = useCountUp(data?.usedRegistrations || 0);
  const pending = useCountUp(data?.remainingQuota || 0);

  // ---------------------------
  // Progress Bar Calculation
  // ---------------------------
  const progress =
    data?.totalQuota > 0
      ? Math.round((data.usedRegistrations / data.totalQuota) * 100)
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

        {/* ------------- CARD 1 ------------- */}
        
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-sm hover:shadow-md transition">
          <CardHeader className="text-center">
            <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Total Registration Allotted
            </CardTitle>
          </CardHeader>

          <CardContent className="text-center pb-6">
            {loading ? (
              <Skeleton className="h-7 w-24 mx-auto" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{totalQuota}</p>
            )}

            <p className="text-sm text-gray-600 mt-3">
              Registration Starts From <strong>{startDateTime}</strong>
            </p>
          </CardContent>
        </Card>

        {/* ------------- CARD 2 ------------- */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-sm hover:shadow-md transition">
          <CardHeader className="text-center">
            <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-green-600" />
              Approved Registrations
            </CardTitle>
          </CardHeader>

          <CardContent className="text-center pb-6">
            {loading ? (
              <Skeleton className="h-7 w-24 mx-auto" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{approved}</p>
            )}

            <p className="text-sm text-gray-600 mt-3">
              Today: <strong>{getIndianFormattedDate()}</strong>
            </p>
          </CardContent>
        </Card>

        {/* ------------- CARD 3 ------------- */}
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-sm hover:shadow-md transition">
          <CardHeader className="text-center">
            <CardTitle className="text-lg text-gray-700 flex items-center justify-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              Remaining Registrations
            </CardTitle>
          </CardHeader>

          <CardContent className="text-center pb-6">
            {loading ? (
              <Skeleton className="h-7 w-24 mx-auto" />
            ) : (
              <p className="text-3xl font-bold text-gray-900">{pending}</p>
            )}

            <p className="text-sm text-gray-600 mt-3">
              Valid Till <strong>{endDateTime}</strong>
            </p>

            {/* Progress Bar */}
            {!loading && (
              <div className="mt-4">
                <div className="w-full bg-gray-300 rounded-full h-3">
                  <div
                    className="bg-yellow-500 h-3 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <p className="text-xs text-gray-700 mt-1">
                  {progress}% registrations completed
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
