'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FaUsers, FaHotel, FaPlane, FaFile, FaStar, FaCheckCircle } from "react-icons/fa";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { motion, Variants } from "framer-motion";
import { tiersConfig, TierName } from "@/data/tiersConfig";

// ✅ Animation Variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 12 } },
};

// ✅ Sponsor Demo Info
const sponsorInfo = {
  name: "Sun Pharma",
  tier: "Diamond" as TierName,
  logo: "/logo.png",
  used: {
    registrations: 45,
    accommodations: 30,
    travel: 20,
  },
};

const COLORS = ["#0284c7", "#0ea5e9", "#38bdf8"];

// ✅ Static Activity Feed
const activities = [
  "5 new registrations added",
  "Accommodation booked for 3 delegates",
  "Flight tickets issued for 2 users",
  "Sponsor logo updated",
  "Gold tier perks unlocked",
  "Downloaded monthly report",
  "Team member John added as collaborator",
];

export default function SponsorDashboard() {
  const tierData = tiersConfig[sponsorInfo.tier];

  const quotaData = [
    { name: "Registrations", used: sponsorInfo.used.registrations, total: tierData.quotas.registrations, icon: FaUsers },
    { name: "Accommodation", used: sponsorInfo.used.accommodations, total: tierData.quotas.accommodations, icon: FaHotel },
    { name: "Travel", used: sponsorInfo.used.travel, total: tierData.quotas.travel, icon: FaPlane },
  ];

  const chartData = quotaData.map((q) => ({
    name: q.name,
    value: Math.round((q.used / q.total) * 100),
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Sponsor Tier Card */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className={`rounded-2xl shadow-md border-l-4 ${tierData.border}`}>
          <CardContent className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              {sponsorInfo.logo && (
                <img
                  src={sponsorInfo.logo}
                  alt="Sponsor Logo"
                  className="h-[120px] w-[120px] rounded-full object-cover border"
                />
              )}
              <div>
                <h2 className="text-xl font-bold text-sky-800 mb-1">{sponsorInfo.name}</h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${tierData.color}`}
                >
                  <FaStar className="h-3 w-3" />
                  {sponsorInfo.tier} Sponsor
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {quotaData.map((q) => {
          const percent = (q.used / q.total) * 100;
          const Icon = q.icon;
          return (
            <motion.div key={q.name} variants={item}>
              <Card className="rounded-2xl shadow-md hover:shadow-lg transition">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{q.name}</CardTitle>
                  <Icon className="h-5 w-5 text-sky-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{q.used}/{q.total}</div>
                  <Progress value={percent} className="h-2 mt-2" />
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {/* Reports Card */}
        <motion.div variants={item}>
          <Card className="rounded-2xl shadow-md hover:shadow-lg transition">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Reports</CardTitle>
              <FaFile className="h-5 w-5 text-sky-700" />
            </CardHeader>
            <CardContent>
              <Button className="w-full mt-1">Download Report</Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Left (Quota + Perks) & Right (Activity Feed) */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Left Side */}
        <motion.div className="space-y-6" variants={item}>
          {/* Quota Usage Chart */}
          <Card className="rounded-2xl shadow-md">
            <CardHeader>
              <CardTitle>Quota Usage</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tier Perks */}
          <Card className="rounded-2xl shadow-md">
            <CardHeader>
              <CardTitle>{sponsorInfo.tier} Perks</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {tierData.perks.map((perk, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="text-sm flex items-center gap-2"
                  >
                    ✅ {perk}
                  </motion.li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Side - Activity Feed */}
        <motion.div variants={item}>
          <Card className="rounded-2xl shadow-md h-full">
            <CardHeader>
              <CardTitle>Activity Feed</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                {activities.map((activity, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-2 text-sm"
                  >
                    <FaCheckCircle className="text-green-500" />
                    {activity}
                  </motion.li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
