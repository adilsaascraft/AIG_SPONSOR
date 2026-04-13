"use client";

import { useRouter } from "next/navigation";
import { UsersIcon, GlobeIcon, TicketIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import BarChartInteractive from "@/components/BarChart";
import ChartPieDonutText from "@/components/PieChart";

// ----------------------
// 🔥 DUMMY DATA
// ----------------------
const dashboard = {
  registrationQuota: 10,
  registrationUsed: 6,
  accommodationQuota: 8,
  accommodationUsed: 5,
  travelQuota: 5,
  travelUsed: 2,
};

export default function SponsorDashboard() {
  const router = useRouter();

  const quickLinks = [
    {
      label: "Add Registration",
      path: "/sponsor/registration",
      icon: UsersIcon,
    },
    {
      label: "Accommodation",
      path: "/sponsor/accommodation",
      icon: GlobeIcon,
    },
    {
      label: "Travel",
      path: "/sponsor/travel",
      icon: TicketIcon,
    },
  ];

  const pieData = [
    { name: "Registrations", value: dashboard.registrationUsed },
    { name: "Accommodation", value: dashboard.accommodationUsed },
    { name: "Travel", value: dashboard.travelUsed },
  ];

  return (
    <div className="p-6 space-y-6">

      {/* ---------------------- */}
      {/* 🔹 HEADER */}
      {/* ---------------------- */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Sponsor Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Track your usage and manage actions
        </p>
      </div>

      {/* ---------------------- */}
      {/* 🔹 QUOTA CARDS (PRIMARY) */}
      {/* ---------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuotaCard
          title="Registrations"
          used={dashboard.registrationUsed}
          total={dashboard.registrationQuota}
        />

        <QuotaCard
          title="Accommodation"
          used={dashboard.accommodationUsed}
          total={dashboard.accommodationQuota}
        />

        <QuotaCard
          title="Travel"
          used={dashboard.travelUsed}
          total={dashboard.travelQuota}
        />
      </div>

      {/* ---------------------- */}
      {/* 🔹 MAIN GRID */}
      {/* ---------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* QUICK ACTIONS */}
        <Card className="col-span-1">
          <CardContent className="p-4">
            <p className="font-medium mb-3">Quick Actions</p>

            <div className="space-y-2">
              {quickLinks.map(({ label, path, icon: Icon }) => (
                <button
                  key={label}
                  onClick={() => router.push(path)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded bg-muted hover:bg-muted/70 transition"
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* BAR CHART */}
        <Card className="col-span-2">
          <CardContent className="p-4">
            <p className="font-medium mb-2">Usage Trend</p>
            <BarChartInteractive />
          </CardContent>
        </Card>

        {/* PIE CHART */}
        <Card className="col-span-1">
          <CardContent className="p-4">
            <p className="font-medium mb-2">Usage Distribution</p>

            <ChartPieDonutText
            />
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

// ----------------------
// 🔹 QUOTA CARD (REFINED)
// ----------------------
function QuotaCard({
  title,
  used,
  total,
}: {
  title: string;
  used: number;
  total: number;
}) {
  const remaining = total - used;
  const percentage = total ? (used / total) * 100 : 0;

  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>
          <span className="text-xs text-muted-foreground">
            {Math.round(percentage)}%
          </span>
        </div>

        <div className="text-2xl font-semibold">
          {used}
          <span className="text-muted-foreground text-sm"> / {total}</span>
        </div>

        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="text-xs text-muted-foreground">
          {remaining > 0
            ? `${remaining} remaining`
            : "Quota exhausted"}
        </p>
      </CardContent>
    </Card>
  );
}