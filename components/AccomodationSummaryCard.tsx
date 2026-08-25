'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { formatShortDate, getIndianFormattedDate } from '@/lib/formatIndianDate'

// --------------------
// Types
// --------------------
type DateWise = {
  hotelName: string
  roomCategoryId: string
  roomCategoryName: string
  date: string
  totalQuota: number
  used: number
  remaining: number
}

type RoomCategoryWise = {
  hotelId: string
  hotelName: string
  roomCategoryId: string
  roomCategoryName: string
  totalQuota: number
  used: number
  remaining: number
}

type HotelWise = {
  hotelId: string
  hotelName: string
  totalQuota: number
  used: number
  remaining: number
}

type ApiResponse = {
  dateWise: DateWise[]
  roomCategoryWise: RoomCategoryWise[]
  hotelWise: HotelWise[]
}

// --------------------
// Utils
// --------------------
const groupByHotel = (data: DateWise[]) => {
  return data.reduce(
    (acc, item) => {
      if (!acc[item.hotelName]) {
        acc[item.hotelName] = []
      }

      acc[item.hotelName].push(item)

      return acc
    },
    {} as Record<string, DateWise[]>,
  )
}

// --------------------
// Page
// --------------------
export default function AccommodationSummaryPage() {
  const params = useParams()

  const eventId =
    params?.eventId && !Array.isArray(params.eventId) ? params.eventId : null

  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)

  // ---------------------------
  // Fetch
  // ---------------------------
  const loadSummary = async () => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation-summary`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      )

      const result = await res.json()

      if (!res.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch')
      }

      setData(result.data)
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!eventId) return

    loadSummary()
  }, [eventId])

  // ---------------------------
  // Aggregations (TOP)
  // ---------------------------
  const totalQuota =
    data?.hotelWise.reduce((sum, hotel) => sum + hotel.totalQuota, 0) || 0

  const used = data?.hotelWise.reduce((sum, hotel) => sum + hotel.used, 0) || 0

  const remaining =
    data?.hotelWise.reduce((sum, hotel) => sum + hotel.remaining, 0) || 0

  const progress = totalQuota > 0 ? Math.round((used / totalQuota) * 100) : 0

  // ---------------------------
  // Grouped date-wise
  // ---------------------------
  const grouped = useMemo(() => groupByHotel(data?.dateWise || []), [data])

  // ---------------------------
  // Loading
  // ---------------------------
  if (loading) {
    return (
      <div className="p-4 space-y-6">
        <Skeleton className="h-8 w-48" />

        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    )
  }

  if (!data) {
    return <p className="text-center text-gray-500 py-10">No data available</p>
  }

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <div className="flex flex-col gap-8 py-4">
      {/* ===================== */}
      {/* TOP SUMMARY */}
      {/* ===================== */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="text-center">
            <CardTitle>Number of Room Allocation</CardTitle>
          </CardHeader>

          <CardContent className="text-center">
            <p className="text-3xl font-bold">{totalQuota || '-'}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="text-center">
            <CardTitle>Number of Room Booked</CardTitle>
          </CardHeader>

          <CardContent className="text-center">
            <p className="text-3xl font-bold">{used || '-'}</p>

            <p className="text-sm text-gray-600 mt-3">
              Today: <strong>{getIndianFormattedDate()}</strong>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardHeader className="text-center">
            <CardTitle>Available Room for Booking</CardTitle>
          </CardHeader>

          <CardContent className="text-center">
            <p className="text-3xl font-bold">{remaining || '-'}</p>

            <div className="mt-3">
              <div className="w-full bg-gray-300 h-3 rounded-full">
                <div
                  className="bg-yellow-500 h-3 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="text-xs mt-1">{progress}% used</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===================== */}
      {/* HOTEL WISE */}
      {/* ===================== */}
      <div>
        <h2 className="text-xl font-semibold text-sky-800 mb-4">
          Hotel Summary
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {data.hotelWise.map((hotel) => {
            const percentage =
              hotel.totalQuota > 0
                ? Math.round((hotel.used / hotel.totalQuota) * 100)
                : 0

            return (
              <Card
                key={hotel.hotelId}
                className="bg-gradient-to-br from-sky-50 to-sky-100 border-sky-200"
              >
                <CardHeader className="text-center">
                  <CardTitle>🏨 {hotel.hotelName}</CardTitle>
                </CardHeader>

                <CardContent className="text-center">
                  <p className="text-lg font-semibold">
                    {hotel.used} / {hotel.totalQuota} Rooms Booked
                  </p>

                  <p className="text-sm text-gray-600">
                    {hotel.remaining} Rooms Available
                  </p>

                  <div className="mt-2">
                    <div className="w-full bg-gray-300 h-2 rounded-full">
                      <div
                        className="bg-sky-600 h-2 rounded-full"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* ===================== */}
      {/* ROOM CATEGORY WISE */}
      {/* ===================== */}
      <div>
        <h2 className="text-xl font-semibold text-sky-800 mb-4">
          Room Category Summary
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {data.roomCategoryWise.map((category) => {
            const percentage =
              category.totalQuota > 0
                ? Math.round((category.used / category.totalQuota) * 100)
                : 0

            return (
              <Card
                key={`${category.hotelId}-${category.roomCategoryId}`}
                className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200"
              >
                <CardHeader className="text-center">
                  <CardTitle>🏨 {category.hotelName}</CardTitle>

                  <p className="text-sm text-purple-700 font-medium">
                    {category.roomCategoryName}
                  </p>
                </CardHeader>

                <CardContent className="text-center">
                  <p className="text-lg font-semibold">
                    {category.used} / {category.totalQuota} Rooms Booked
                  </p>

                  <p className="text-sm text-gray-600">
                    {category.remaining} Rooms Available
                  </p>

                  <div className="mt-2">
                    <div className="w-full bg-gray-300 h-2 rounded-full">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* ===================== */}
      {/* DATE WISE (GROUPED) */}
      {/* ===================== */}
      <div>
        <h2 className="text-xl font-semibold text-sky-800 mb-4">
          Date-wise Breakdown
        </h2>

        {Object.entries(grouped).map(([hotel, records]) => (
          <Card key={hotel} className="mb-6">
            <CardHeader>
              <CardTitle>🏨 {hotel}</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {records.map((item, index) => {
                  const percentage =
                    item.totalQuota > 0
                      ? Math.round((item.used / item.totalQuota) * 100)
                      : 0

                  return (
                    <div
                      key={`${item.date}-${item.roomCategoryId}-${index}`}
                      className="p-4 rounded-md border bg-gray-50"
                    >
                      <p className="font-medium flex flex-col items-center text-center mt-1">
                        {formatShortDate(new Date(item.date))}
                      </p>

                      <p className="text-sm text-center font-semibold text-sky-700 mt-2">
                        {item.roomCategoryName}
                      </p>

                      <div className="flex flex-col items-center text-center mt-2">
                        <p className="text-sm font-semibold">
                          {item.used} / {item.totalQuota} Rooms Booked
                        </p>

                        <p className="text-xs text-gray-500">
                          {item.remaining} Rooms Available
                        </p>
                      </div>

                      <div className="mt-2">
                        <div className="w-full bg-gray-300 h-2 rounded-full">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
