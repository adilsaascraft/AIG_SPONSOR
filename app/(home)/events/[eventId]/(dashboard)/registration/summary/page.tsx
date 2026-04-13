"use client";

import RegistrationSummaryCard from "@/components/RegistrationSummaryCard";
import React, { useMemo, useState, useEffect } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import { fetcher } from "@/lib/fetcher";
import { DataTable } from "@/components/DataTable";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown, Download } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { toPng } from "html-to-image";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { toast } from "sonner";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import EventBadge from "@/components/EventBadge";
import { createRoot } from "react-dom/client";


function getHiddenContainer() {
  let container = document.getElementById("hidden-badge-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "hidden-badge-container";

    Object.assign(container.style, {
      position: "fixed",
      top: "-9999px",
      left: "-9999px",
      display: "inline-block", // ✅ FIX
      opacity: "0",
      pointerEvents: "none",
      zIndex: "-99999",
    });

    document.body.appendChild(container);
  }

  return container;
}

export async function generatePremiumBadgePNG(registration: any) {
  try {
    const event = registration?.eventId || {};
    const container = getHiddenContainer();
    container.innerHTML = "";

    const wrapper = document.createElement("div");
    container.appendChild(wrapper);

    function parseDDMMYYYY(dateStr: string) {
      if (!dateStr) return null;
      const [day, month, year] = dateStr.split("/").map(Number);
      return new Date(year, month - 1, day);
    }

    const startDateObj = parseDDMMYYYY(event?.startDate);
    const endDateObj = parseDDMMYYYY(event?.endDate);

    const start = startDateObj
      ? getIndianFormattedDate(startDateObj)
      : "Invalid Date";
    const end = endDateObj
      ? getIndianFormattedDate(endDateObj)
      : "Invalid Date";

    const regNum =
      registration.regNum || `REG-${registration._id || ""}`;

    // QR
    const QRCode = (await import("qrcode")).default;
    const canvas = document.createElement("canvas");

    await QRCode.toCanvas(canvas, regNum, {
      width: 600,
      margin: 1,
    });

    const qrSrc = canvas.toDataURL("image/png");

    // Render badge
    const rootDiv = document.createElement("div");
    wrapper.appendChild(rootDiv);

    const root = createRoot(rootDiv);

    root.render(
      <EventBadge
        name={registration.name}
        prefix={registration.prefix}
        regNum={regNum}
        eventName={event?.eventName || "Event"}
        start={start}
        end={end}
        qrSrc={qrSrc}
        role="SPONSOR"
      />
    );

    await new Promise((r) => setTimeout(r, 300));

    const badgeNode = wrapper.querySelector("#badge-root");

    if (!badgeNode) throw new Error("Badge not found");

    // ✅ FINAL FIX: capture ONLY badge
    const dataUrl = await toPng(badgeNode as HTMLElement, {
      pixelRatio: 3,
      backgroundColor: "#ffffff",
    });

    const fileName = `${registration.name
      ?.replace(/\s+/g, "_")
      .toLowerCase()}_${regNum}_badge.png`;

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    container.innerHTML = "";

    toast.success("Badge downloaded");
  } catch (err) {
    console.error(err);
    toast.error("Failed to generate badge");
  }
}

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
  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}

export default function RegistrationSummaryPage() {
  const { eventId } = useParams();

  const { data } = useSWR(
    eventId ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations` : null,
    fetcher
  );

  const registrations = useMemo(() => data?.data ?? [], [data]);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (registrations.length > 0) {
      const created = new Date(registrations[0].createdAt);
      setSelectedMonth(created.getMonth());
      setSelectedYear(created.getFullYear());
    }
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg: any) => {
      const d = new Date(reg.createdAt);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [registrations, selectedMonth, selectedYear]);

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
        <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />
      ),
    },
    {
      accessorKey: "regNum",
      header: sortableHeader("Registration No."),
      cell: ({ row }) => <span className="font-semibold">{row.original.regNum}</span>,
    },
    { accessorKey: "name", header: sortableHeader("Full Name") },
    { accessorKey: "gender", header: sortableHeader("Gender") },
    {
      accessorKey: "registrationSlabId.slabName",
      header: "Category",
      cell: ({ row }) => <span>{row.original.registrationSlabId?.slabName || "Other"}</span>,
    },
    {
      accessorKey: "email",
      header: "Contact Details",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.email}</div>
          <div className="text-sm text-gray-500">{row.original.mobile}</div>
        </div>
      ),
    },
    { accessorKey: "address", header: "Address" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "state", header: "State" },
    { accessorKey: "country", header: "Country" },

    {
      id: "badge",
      header: "Download Badge",
      cell: ({ row }) => {
        const reg = row.original;
        return (
          <Button
            size="sm"
            className="flex items-center gap-2 bg-sky-700 hover:bg-sky-800 text-white"
            onClick={() => generatePremiumBadgePNG(reg)}
          >
            <Download className="w-4 h-4" />
            Download Badge
          </Button>
        );
      },
    },
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Summary</h1>

      <RegistrationSummaryCard />

      {/* MONTH FILTER */}
      <div className="flex items-center gap-3 mt-6 mb-3">
  <label className="font-medium">Filter by Month:</label>

  {/* Month Select (Shadcn) */}
  <Select
    value={String(selectedMonth)}
    onValueChange={(value) => setSelectedMonth(Number(value))}
  >
    <SelectTrigger className="w-[140px]">
      <SelectValue placeholder="Select Month" />
    </SelectTrigger>
    <SelectContent>
      {Array.from({ length: 12 }).map((_, i) => (
        <SelectItem key={i} value={String(i)}>
          {new Date(2025, i, 1).toLocaleString("en-US", { month: "long" })}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>

  {/* Year Select (Shadcn) */}
  <Select
    value={String(selectedYear)}
    onValueChange={(value) => setSelectedYear(Number(value))}
  >
    <SelectTrigger className="w-[120px]">
      <SelectValue placeholder="Select Year" />
    </SelectTrigger>
    <SelectContent>
      {[2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040].map((yr) => (
        <SelectItem key={yr} value={String(yr)}>
          {yr}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>


      <h2 className="text-xl font-semibold my-3">
        Registrations for{" "}
        {new Date(selectedYear, selectedMonth).toLocaleString("en-US", {
          month: "long",
          year: "numeric",
        })}
      </h2>

      <DataTable data={filteredRegistrations} columns={columns} />
    </div>
  );
}
