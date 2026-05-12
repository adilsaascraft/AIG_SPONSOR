"use client";

import useSWR from "swr";
import { useParams } from "next/navigation";
import { Pie, PieChart } from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { fetcher } from "@/lib/fetcher";

export default function AttendenceChart() {
  const params = useParams();
  const eventId = params?.eventId as string;

  // ---------------- API CALL ----------------
  const { data } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/quota-summary`
      : null,
    fetcher
  );

  const quota = data?.data;

  const totalQuota = quota?.totalQuota || 0;
  const used = quota?.usedRegistrations || 0;
  const remaining = quota?.remainingQuota || 0;

  // ---------------- CHART DATA ----------------
  const chartData = [
    {
      attendence: "Used",
      visitors: used,
      fill: "#0ea5e9", // sky blue
    },
    {
      attendence: "Remaining",
      visitors: remaining,
      fill: "#22c55e", // green
    },
    {
      attendence: "Total",
      visitors: totalQuota,
      fill: "#f97316", // orange
    },
  ];

  const totalVisitors = chartData.reduce(
    (sum, item) => sum + item.visitors,
    0
  );

  // ---------------- CHART CONFIG ----------------
  const chartConfig = {
    visitors: {
      label: "Quota",
    },
  } satisfies ChartConfig;

  return (
    <Card className="flex flex-col w-full rounded-2xl shadow-sm">
      <CardHeader className="pb-0">
        <CardTitle>Registration Quota</CardTitle>
      </CardHeader>

      <CardContent className="flex-1 pb-4">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-between">

          {/* PIE CHART */}
          <ChartContainer
            config={chartConfig}
            className="flex justify-center w-full sm:w-[260px] h-[260px]"
          >
            <PieChart width={250} height={250}>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />

              <Pie
                data={chartData}
                dataKey="visitors"
                nameKey="attendence"
                innerRadius={65}
                outerRadius={100}
                stroke="none"
                label={({ cx, cy }) => (
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={cx}
                      y={cy}
                      fontSize="20"
                      fontWeight="bold"
                    >
                      {used}/{totalQuota}
                    </tspan>
                  </text>
                )}
              />
            </PieChart>
          </ChartContainer>

          {/* LEGEND */}
          <div className="flex flex-col gap-3 text-sm w-full max-w-[220px] mx-auto sm:mx-0">
            {chartData.map((item) => (
              <div
                key={item.attendence}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-gray-700">
                    {item.attendence}
                  </span>
                </div>

                <span className="font-semibold">
                  {item.visitors}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* FOOTER TEXT */}
        <div className="text-center mt-4 text-sm text-gray-500">
          {remaining} slots remaining out of {totalQuota}
        </div>
      </CardContent>
    </Card>
  );
}