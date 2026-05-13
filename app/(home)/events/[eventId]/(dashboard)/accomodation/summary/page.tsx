"use client";


import React, { useMemo, useState, useEffect } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { fetcher } from "@/lib/fetcher";
import { DataTable } from "@/components/DataTable";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown, CheckCircle, XCircle } from "lucide-react";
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
  header: "Primary Attendee",
  cell: ({ row }) => {
    const primary = row.original.eventRegistrationId;

    return (
      <div>
        <div className="font-medium">
          {primary?.name || "N/A"}
        </div>

        <div className="text-xs text-gray-500">
          {primary?.regNum || "N/A"}
        </div>
      </div>
    );
  },
},

// Primary Attendee Contact Details
{
  header: "Contact Details",
  cell: ({ row }) => {
    const primary = row.original.eventRegistrationId;

    return (
      <div>
        <div className="font-medium">
          {primary?.email || "N/A"}
        </div>

        <div className="text-xs text-gray-500">
          {primary?.mobile || "N/A"}
        </div>
      </div>
    );
  },
},

// Secondary Attendee Name
{
  header: "Secondary Attendee",
  cell: ({ row }) => {
    const secondary = row.original.otherEventRegistrationId;

    if (
      row.original.roomType !== "Twin Sharing" ||
      !secondary
    ) {
      return (
        <span className="text-muted-foreground">
          N/A
        </span>
      );
    }

    return (
      <div className="space-y-1">
        <div className="font-medium text-sky-700">
          {secondary?.name || "N/A"}
        </div>

        <div className="text-xs text-gray-500">
          {secondary?.regNum || "N/A"}
        </div>

        <span className="inline-block text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">
          Secondary Attendee
        </span>
      </div>
    );
  },
},

// Secondary Attendee Contact Details
{
  header: "Contact Details",
  cell: ({ row }) => {
    const secondary = row.original.otherEventRegistrationId;

    if (
      row.original.roomType !== "Twin Sharing" ||
      !secondary
    ) {
      return (
        <span className="text-muted-foreground">
          N/A
        </span>
      );
    }

    return (
      <div>
        <div className="font-medium">
          {secondary?.email || "N/A"}
        </div>

        <div className="text-xs text-gray-500">
          {secondary?.mobile || "N/A"}
        </div>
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
      header: "Room Category",
      accessorKey: "roomType",
    },

    // Guest
    {
      header: "Guest Name",
      cell: ({ row }) => row.original.guestName || <span className="text-gray-500">N/A</span> ,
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

    {
  header: "Quota Used For This Booking",
  cell: ({ row }) => {
    return (
      <div className="flex items-center justify-center font-semibold">
        {row.original.accomodationDays?.length || 0}
      </div>
    );
  },
},

{
  header: ("Transferred Acoomodation"),
  accessorKey: "isAssignedAccomodationService",
  cell: ({ row }) => {
    const assigned = row.original?.isAssignedAccomodationService;

    return assigned ? (
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
        <CheckCircle className="h-4 w-4" />
        Yes
      </div>
    ) : (
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
        <XCircle className="h-4 w-4" />
        No
      </div>
    );
  },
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