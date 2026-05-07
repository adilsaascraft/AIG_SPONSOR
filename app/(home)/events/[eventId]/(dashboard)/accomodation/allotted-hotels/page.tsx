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
  checkinDateTime: string;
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
    <h1 className="text-2xl font-bold">
      Allotted Hotels
    </h1>

    {/* Loading */}
    {isLoading && (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

      {data?.map((hotel) => (
        <Card
          key={hotel.hotelId}
          className="p-0 overflow-hidden border shadow-sm hover:shadow-lg transition duration-300"
        >

          {/* 🔹 Image Header */}
          <div className="relative h-[250px] w-full">
            <Image
              src={hotel.hotelImage || "/placeholder.jpg"}
              alt={hotel.hotelName}
              fill
              className="object-fit"
            />
          </div>

          {/* 🔹 Card Content */}
          <CardContent className="space-y-4 p-4">

            {/* 🏨 HOTEL NAME (FIXED POSITION) */}
            <div className="text-center">
              <h2 className="text-lg font-semibold text-sky-800">
                🏨 {hotel.hotelName}
              </h2>
            </div>

            {/* 🔹 Check-in / Check-out */}
            <div className="grid grid-cols-2 gap-4 text-center bg-gray-50 rounded-md p-3">

              <div>
                <p className="text-xs text-gray-500">Standard Check-In Time</p>
                <p className="font-semibold text-sky-800">
                  {hotel.checkinTime}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Standard Check-Out Time</p>
                <p className="font-semibold text-sky-800">
                  {hotel.checkoutTime}
                </p>
              </div>

            </div>

            {/* 🔹 Dates Section */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Alloted Rooms
              </p>

              <div className="flex flex-wrap gap-2">
                {hotel.dates.map((item) => (
                  <div
                    key={item.quotaId}
                    className="px-3 py-2 rounded-md bg-sky-50 border border-sky-200 text-sm"
                  >
                    <p className="font-medium text-gray-800">
                      {formatShortDate(
                        new Date(item.checkinDateTime)
                      )}
                    </p>

                    <p className="text-xs text-gray-600">
                      {item.numberOfQuota} rooms
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </CardContent>
        </Card>
      ))}

    </div>
  </div>
);
}