"use client";


import React, { useMemo, useState, useEffect } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { fetcher } from "@/lib/fetcher";
import { DataTable } from "@/components/DataTable";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import AccomodationSummaryCard from "@/components/AccomodationSummaryCard";

// ---------------- SORT HEADER ----------------
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {label}
        {sorted === "asc" && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === "desc" && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    );
  };
  return HeaderComponent;
}

export default function TravelPage() {
  const { eventId } = useParams();

  // ✅ NEW TRAVEL API
  const { data } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/travel`
      : null,
    fetcher
  );

  const travels = useMemo(() => data?.data ?? [], [data]);

  // ---------------- FILTER ----------------
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (travels.length > 0) {
      const created = new Date(travels[0].createdAt);
      setSelectedMonth(created.getMonth());
      setSelectedYear(created.getFullYear());
    }
  }, [travels]);

  const filteredTravels = useMemo(() => {
    return travels.filter((t: any) => {
      const d = new Date(t.createdAt);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [travels, selectedMonth, selectedYear]);

const columns: ColumnDef<any>[] = [
  // ✅ SELECT
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
      />
    ),
  },

  // 👤 TRAVELLER
  {
    header: "Attendee Name",
    cell: ({ row }) => {
      const r = row.original.eventRegistrationId;

      return (
        <div>
          <div className="font-semibold">
            {r?.prefix} {r?.name}{" "}
          </div>
          <div className="text-sm text-gray-500">{r?.regNum}</div>
        </div>
      );
    },
  },

  // 📧 CONTACT
  {
    header: "Attendee Contact",
    cell: ({ row }) => {
      const r = row.original.eventRegistrationId;

      return (
        <div>
          <div className="font-medium">{r?.email}</div>
          <div className="text-sm text-gray-500">{r?.mobile}</div>
        </div>
      );
    },
  },

  // 🏢 AGENT
  {
    header: "Travel Agent",
    cell: ({ row }) => {
      const a = row.original.travelAgentId;

      return (
        <div>
          <div className="font-semibold">{a?.agentName}</div>
          <div className="text-sm text-gray-500">{a?.company}</div>
        </div>
      );
    },
  },

  // 📞 AGENT CONTACT
  {
    header: "Agent Contact",
    cell: ({ row }) => {
      const a = row.original.travelAgentId;

      return (
        <div>
          <div>{a?.email}</div>
          <div className="text-sm text-gray-500">{a?.mobile}</div>
        </div>
      );
    },
  },

  // 🟦 ARRIVAL (COMPACT BLOCK)
  {
    header: "Arrival",
    cell: ({ row }) => {
      const d = row.original;

      return (
        <div className="space-y-1">
          <div className="font-medium">
            {d.arrivalPickupPoint}
          </div>
          <div className="text-sm text-gray-500">
            {d.arrivalPickupPointType}
          </div>
          <div className="text-sm">
            {d.arrivalPickupDate} • {d.arrivalPickupTime}
          </div>
          <div className="text-xs text-gray-500">
            → {d.arrivalDropOffPoint}
          </div>
        </div>
      );
    },
  },

  // 🟩 DEPARTURE (COMPACT BLOCK)
  {
    header: "Departure",
    cell: ({ row }) => {
      const d = row.original;

      return (
        <div className="space-y-1">
          <div className="font-medium">
            {d.departurePickupPoint}
          </div>
          <div className="text-sm text-gray-500">
            {d.departurePickupPointType}
          </div>
          <div className="text-sm">
            {d.departurePickupDate} • {d.departurePickupTime}
          </div>
          <div className="text-xs text-gray-500">
            → {d.departureDropOffPoint}
          </div>
        </div>
      );
    },
  },
];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Travel Summary</h1>

      {/* SUMMARY CARD */}
      <AccomodationSummaryCard />

      {/* FILTER */}
      <div className="flex items-center gap-3 mt-6 mb-3">
        <label className="font-medium">Travel Booked For:</label>

        {/* MONTH */}
        <Select
          value={String(selectedMonth)}
          onValueChange={(v) => setSelectedMonth(Number(v))}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: 12 }).map((_, i) => (
              <SelectItem key={i} value={String(i)}>
                {new Date(2025, i, 1).toLocaleString("en-US", {
                  month: "long",
                })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* YEAR */}
        <Select
          value={String(selectedYear)}
          onValueChange={(v) => setSelectedYear(Number(v))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            {[2026, 2027, 2028, 2029, 2030].map((yr) => (
              <SelectItem key={yr} value={String(yr)}>
                {yr}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* TABLE TITLE */}
      <h2 className="text-xl font-semibold my-3">
        Travel for{" "}
        {new Date(selectedYear, selectedMonth).toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </h2>

      {/* TABLE */}
      <DataTable data={filteredTravels} columns={columns} />
    </div>
  );
}