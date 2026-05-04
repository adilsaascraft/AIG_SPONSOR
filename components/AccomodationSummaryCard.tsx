"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// --------------------
// Types
// --------------------
type DateWise = {
  hotelName: string;
  date: string;
  totalQuota: number;
  used: number;
  remaining: number;
};

type HotelWise = {
  hotelName: string;
  totalQuota: number;
  used: number;
  remaining: number;
};

type ApiResponse = {
  dateWise: DateWise[];
  hotelWise: HotelWise[];
};

// --------------------
// Utils
// --------------------
const groupByHotel = (data: DateWise[]) => {
  return data.reduce((acc, item) => {
    if (!acc[item.hotelName]) acc[item.hotelName] = [];
    acc[item.hotelName].push(item);
    return acc;
  }, {} as Record<string, DateWise[]>);
};

// --------------------
// Page
// --------------------
export default function AccommodationSummaryPage() {
  const params = useParams();

  // ✅ Safe param extraction (prevents undefined/array issues)
  const eventId =
    params?.eventId && !Array.isArray(params.eventId)
      ? params.eventId
      : null;

  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // ---------------------------
  // Fetch
  // ---------------------------
  const loadSummary = async () => {
    try {
      const token = localStorage.getItem("token");

      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation-summary`;

      const res = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch");
      }

      setData(result.data);
    } catch (error: any) {
      console.error("🔥 FETCH ERROR:", error);
      toast.error(error.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!eventId) return;
    loadSummary();
  }, [eventId]);

  // ---------------------------
  // Derived
  // ---------------------------
  const groupedData = useMemo(
    () => groupByHotel(data?.dateWise || []),
    [data]
  );

  // ---------------------------
  // Early states
  // ---------------------------
  if (!eventId) return null;

  if (loading) {
    return (
      <div className="p-4 space-y-6">
        <Skeleton className="h-8 w-48" />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>

        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <p className="text-center text-gray-500 py-10">
        No data available
      </p>
    );
  }

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <div className="flex flex-col gap-6 py-4 px-4">
      {/* Heading */}
      <h1 className="text-2xl font-bold text-sky-800">
        Accommodation Summary
      </h1>

      {/* ========================= */}
      {/* HOTEL SUMMARY */}
      {/* ========================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {data.hotelWise.map((hotel) => {
          const progress =
            hotel.totalQuota > 0
              ? Math.round((hotel.used / hotel.totalQuota) * 100)
              : 0;

          return (
            <Card
              key={hotel.hotelName}
              className="shadow-md hover:shadow-xl transition duration-300 hover:-translate-y-1"
            >
              <CardHeader>
                <CardTitle className="text-sky-800">
                  🏨 {hotel.hotelName}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-3 text-center mb-3">
                  <div>
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-bold">{hotel.totalQuota}</p>
                  </div>

                  <div>
                    <p className="text-xs text-green-600">Used</p>
                    <p className="font-bold">{hotel.used}</p>
                  </div>

                  <div>
                    <p className="text-xs text-yellow-600">
                      Remaining
                    </p>
                    <p className="font-bold">{hotel.remaining}</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="w-full bg-gray-200 h-2 rounded-full">
                  <div
                    className="bg-sky-800 h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="text-xs text-right mt-1 text-gray-600">
                  {progress}% used
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ========================= */}
      {/* DATE-WISE BREAKDOWN */}
      {/* ========================= */}
      {Object.keys(groupedData).length === 0 ? (
        <p className="text-center text-gray-500">
          No accommodation data found.
        </p>
      ) : (
        Object.entries(groupedData).map(([hotelName, records]) => {
          const sorted = [...records].sort(
            (a, b) =>
              new Date(a.date).getTime() -
              new Date(b.date).getTime()
          );

          return (
            <Card
              key={hotelName}
              className="shadow-md border hover:shadow-lg transition"
            >
              <CardHeader>
                <CardTitle className="text-sky-800">
                  🏨 {hotelName}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-2">
                  {sorted.map((item, idx) => {
                    const isFull = item.remaining === 0;

                    return (
                      <div
                        key={idx}
                        className={`flex justify-between items-center p-3 rounded-md border transition ${
                          isFull
                            ? "bg-red-50 border-red-200"
                            : "bg-gray-50 hover:bg-sky-50"
                        }`}
                      >
                        <span className="font-medium">
                          {getIndianFormattedDate(
                            new Date(item.date)
                          )}
                        </span>

                        <span className="text-sm">
                          {item.used}/{item.totalQuota}
                        </span>

                        <span
                          className={`text-sm font-medium ${
                            isFull
                              ? "text-red-600"
                              : "text-gray-600"
                          }`}
                        >
                          {item.remaining} left
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}