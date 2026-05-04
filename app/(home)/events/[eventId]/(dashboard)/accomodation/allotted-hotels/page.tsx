"use client";

import useSWR from "swr";
import { useParams } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatShortDate } from "@/lib/formatIndianDate";
import { toast } from "sonner";

// --------------------
// Types
// --------------------
type DateQuota = {
  quotaId: string;
  checkinDate: string;
  numberOfQuota: number;
};

type HotelQuota = {
  hotelId: string;
  hotelName: string;
  hotelImage?: string;
  checkinTime: string;
  checkoutTime: string;
  dates: DateQuota[];
};

// --------------------
// Fetcher
// --------------------
const fetcher = async (url: string) => {
  const token = localStorage.getItem("token");

  const res = await fetch(url, {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.message || "Failed to fetch");
  }

  return json.data;
};

// --------------------
// Skeleton
// --------------------
const HotelCardSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-5 w-40" />
    </CardHeader>
    <CardContent>
      <Skeleton className="w-full h-[250px] rounded-md mb-4" />
      <Skeleton className="h-4 w-32 mb-2" />
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-10 w-full" />
    </CardContent>
  </Card>
);

// --------------------
// Page
// --------------------
export default function AccommodationQuotaPage() {
  const { eventId } = useParams();

  const { data, error, isLoading } = useSWR<HotelQuota[]>(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation-quotas`
      : null,
    fetcher,
    {
      onError: (err) => toast.error(err.message),
    }
  );

  return (
    <div className="p-4 space-y-6">
      {/* 🔷 Heading */}
      <h1 className="text-2xl font-bold text-sky-800">
        Allotted Hotels
      </h1>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <HotelCardSkeleton />
          <HotelCardSkeleton />
          <HotelCardSkeleton />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-red-500 text-center">
          Failed to load accommodation data.
        </p>
      )}

      {/* Empty */}
      {!isLoading && data?.length === 0 && (
        <p className="text-center text-gray-500">
          No accommodation data found.
        </p>
      )}

      {/* Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {data?.map((hotel) => (
          <Card
            key={hotel.hotelId}
            className="shadow-md hover:shadow-xl transition duration-300 hover:-translate-y-1"
          >
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-sky-800">
                🏨 {hotel.hotelName}
              </CardTitle>
            </CardHeader>

            <CardContent>
              {/* Image */}
              <div className="w-full h-[250px] relative mb-4 overflow-hidden rounded-md">
                <Image
                  src={hotel.hotelImage || "/placeholder.jpg"}
                  alt={hotel.hotelName}
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>

              {/* Timings */}
              <div className="flex justify-between text-sm mb-4">
                <span>
                  Check-In:{" "}
                  <strong className="text-sky-800">
                    {hotel.checkinTime}
                  </strong>
                </span>
                <span>
                  Check-Out:{" "}
                  <strong className="text-sky-800">
                    {hotel.checkoutTime}
                  </strong>
                </span>
              </div>

              {/* Dates */}
              <div className="space-y-2">
                {hotel.dates.map((item) => (
                  <div
                    key={item.quotaId}
                    className="flex justify-between items-center p-2 rounded-md border bg-gray-50 hover:bg-sky-50 transition"
                  >
                    <span className="text-sm font-medium">
                      {formatShortDate(
                        new Date(item.checkinDate)
                      )}
                    </span>

                    <h3 className="text-sm font-semibold text-sky-800">
                      <span className="text-black">No.of Quota:</span> {item.numberOfQuota}
                    </h3>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}