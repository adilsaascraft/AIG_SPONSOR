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
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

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

 // --------------------------
  // GET DATA
  // --------------------------
  const { data } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation`,
    fetcher
  );

  const accData = useMemo(() => data?.data ?? [], [data]);

  // ---------------- FILTER ----------------
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (accData.length > 0) {
      const created = new Date(accData[0].createdAt);
      setSelectedMonth(created.getMonth());
      setSelectedYear(created.getFullYear());
    }
  }, [accData]);

  const filteredTravels = useMemo(() => {
    return accData.filter((t: any) => {
      const d = new Date(t.createdAt);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [accData, selectedMonth, selectedYear]);

// --------------------------
  // COLUMNS
  // --------------------------
  const columns: ColumnDef<any>[] = [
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

    // Delegate
    {
      header: "Attendee Name",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;
        return (
          <div>
            <div className="font-medium">{reg?.name}</div>
            <div className="text-xs text-gray-500">{reg?.regNum}</div>
          </div>
        );
      },
    },

     {
      header: "Contact Details",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;
        return (
          <div>
            <div className="font-medium">{reg?.email}</div>
            <div className="text-xs text-gray-500">{reg?.mobile}</div>
          </div>
        );
      },
    },

    // Hotel
    {
      header: "Hotel Name",
      cell: ({ row }) => row.original.hotelId?.hotelName,
    },

    // Room Type
    {
      header: "Room Type",
      accessorKey: "roomType",
    },

    // Guest
    {
      header: "Guest Name",
      cell: ({ row }) => row.original.guestName || "Not Available",
    },

    // Checkin
    {
      header: "Check-in",
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkinDateTime)),
    },

    // Checkout
    {
      header: "Check-out",
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkoutDateTime)),
    },

  ];


  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Accomodation Summary</h1>

      {/* SUMMARY CARD */}
      <AccomodationSummaryCard />

      {/* FILTER */}
      <div className="flex items-center gap-3 mt-6 mb-3">
        <label className="font-medium">Accomodation Booked For:</label>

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
        Accomodation for{" "}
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