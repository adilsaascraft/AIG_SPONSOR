"use client"

import * as React from "react"
import useSWR from "swr"
import { useParams } from "next/navigation"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { fetcher } from "@/lib/fetcher"

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  registrationCount: {
    label: "Registrations",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export default function BarChartInteractive() {
  const params = useParams()

  const eventId = params?.eventId as string

  // ✅ FETCH REGISTRATIONS
  const { data, isLoading } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`
      : null,
    fetcher
  )

  // ✅ GET ARRAY
  const registrations = React.useMemo(
    () => data?.data ?? [],
    [data]
  )

  // ✅ CREATE TREND DATA FROM createdAt
  const chartData = React.useMemo(() => {
    const grouped: Record<string, number> = {}

    registrations.forEach((item: any) => {
      if (!item.createdAt) return

      const date = new Date(item.createdAt)
        .toISOString()
        .split("T")[0]

      grouped[date] = (grouped[date] || 0) + 1
    })

    return Object.entries(grouped)
      .map(([date, count]) => ({
        date,
        registrationCount: count,
      }))
      .sort(
        (a, b) =>
          new Date(a.date).getTime() -
          new Date(b.date).getTime()
      )
  }, [registrations])

  return (
    <Card className="py-0 shadow-sm rounded-2xl border-0">
      <CardHeader>
        <div className="pt-4">
          <CardTitle>
            Registration Trend
          </CardTitle>

          <p className="text-sm text-muted-foreground mt-1">
            Daily registration activity
          </p>
        </div>
      </CardHeader>

      <CardContent className="px-2 sm:p-4">
        {isLoading ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            Loading chart...
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            No registration data available
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ left: 12, right: 12 }}
            >
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value)

                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                }}
              />

              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="w-[180px]"
                    labelFormatter={(value) =>
                      new Date(value).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }
                      )
                    }
                  />
                }
              />

              <Bar
                dataKey="registrationCount"
                fill="var(--color-registrationCount)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}