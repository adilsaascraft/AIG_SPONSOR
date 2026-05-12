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
  SelectItem,
} from "@/components/ui/select";
import EventBadge from "@/components/Badge";
import { createRoot } from "react-dom/client";

/* ================= HELPERS ================= */

function getHiddenContainer() {
  let container = document.getElementById("hidden-badge-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "hidden-badge-container";

    Object.assign(container.style, {
      position: "fixed",
      top: "-9999px",
      left: "-9999px",
      display: "inline-block",
      opacity: "0",
      pointerEvents: "none",
      zIndex: "-99999",
    });

    document.body.appendChild(container);
  }

  return container;
}

// ✅ FIX 1: ADD THIS FUNCTION (MISSING BEFORE)
async function waitForImageLoad(src: string) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = resolve;
    img.onerror = reject;
  });
}

/* ================= BADGE GENERATION ================= */

async function generatePremiumBadgePNG(registration: any) {
  try {
    const event = registration?.eventId || {};
    const container = getHiddenContainer();
    container.innerHTML = "";

    const wrapper = document.createElement("div");
    container.appendChild(wrapper);

    const start = event?.startDateTime
      ? getIndianFormattedDate(new Date(event.startDateTime))
      : "Invalid Date";

    const end = event?.endDateTime
      ? getIndianFormattedDate(new Date(event.endDateTime))
      : "Invalid Date";

    const regNum =
      registration.regNum || `REG-${registration._id || ""}`;

    /* ================= QR ================= */
    const QRCode = (await import("qrcode")).default;
    const canvas = document.createElement("canvas");

    await QRCode.toCanvas(canvas, regNum, {
      width: 600,
      margin: 1,
    });

    const qrSrc = canvas.toDataURL("image/png");

    // ✅ Ensure QR is fully ready
    await waitForImageLoad(qrSrc);

    /* ================= RENDER ================= */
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
        role="Delegate"
      />
    );

    // ✅ FIX 2: Wait properly for React render
    await new Promise((resolve) => setTimeout(resolve, 120));

    const badgeNode = wrapper.querySelector("#badge-root");

    if (!badgeNode) throw new Error("Badge not found");

    // ✅ FIX 3: Strong QR validation
    const images = badgeNode.querySelectorAll("img");

    if (!images || images.length === 0) {
      throw new Error("QR not rendered yet");
    }

    /* ================= PNG ================= */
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

/* ================= SORT HEADER ================= */

function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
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


// Skeleton loading 

function TableSkeleton() {
  return (
    <div className="border rounded-md">
      <div className="divide-y">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="grid grid-cols-10 gap-4 p-4 animate-pulse">
            {Array.from({ length: 10 }).map((_, j) => (
              <div
                key={j}
                className="h-4 bg-gray-200 rounded"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function FilterSkeleton() {
  return (
    <div className="flex items-center gap-3 mt-6 mb-3 animate-pulse">
      <div className="h-4 w-32 bg-gray-200 rounded" />
      <div className="h-10 w-[140px] bg-gray-200 rounded" />
      <div className="h-10 w-[120px] bg-gray-200 rounded" />
    </div>
  );
}

function HeaderSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 w-40 bg-gray-200 rounded" />
      <div className="h-24 bg-gray-200 rounded" />
    </div>
  );
}

/* ================= PAGE ================= */

export default function RegistrationSummaryPage() {
  const { eventId } = useParams();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const { data, isLoading } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`
      : null,
    fetcher
  );

  const registrations = useMemo(() => data?.data ?? [], [data]);

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().getMonth()
  );
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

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
      return (
        d.getMonth() === selectedMonth &&
        d.getFullYear() === selectedYear
      );
    });
  }, [registrations, selectedMonth, selectedYear]);

  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
    },
    {
  id: "attendee",
  header: sortableHeader("Attendee Name"),
  cell: ({ row }) => {
    const prefix = row.original.prefix || "";
    const name = row.original.name || "";
    const regNum = row.original.regNum || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* Prefix + Name */}
        <span className="font-semibold">
          {prefix ? `${prefix} ` : ""}{name || "N/A"}
        </span>

        {/* Reg No */}
        <span className="text-xs text-gray-500">
          {regNum || "N/A"}
        </span>
      </div>
    );
  },
},
    
    { accessorKey: "gender", header: sortableHeader("Gender") },
    {
      accessorKey: "registrationSlabId.slabName",
      header: "Category",
      cell: ({ row }) => <span>{row.original.registrationSlabId?.slabName || "Delegate"}</span>,
    },
    {
      accessorKey: "email",
      header: "Contact Details",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.email}</div>
          <div className="text-sm text-gray-500">{row.original.mobile}</div>
        </div>
      ),
    },
    {
  id: "department",
  header: "Department",
  cell: ({ row }) => {
    const department = row.original.department || "";

    return (
      <div className="flex flex-col leading-tight">
        <span className="font-medium">
          {department || "N/A"}
        </span>
      </div>
    );
  },
},
    
{
  id: "professionalInfo",
  header: "Designation & Affiliation",
  cell: ({ row }) => {
    const designation = row.original.designation || "";
    const affiliation = row.original.affiliation || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* Designation */}
        <span className="font-medium">
          {designation || "N/A"}
        </span>

        {/* Affiliation */}
        <span className="text-xs text-gray-500">
          {affiliation || "N/A"}
        </span>
      </div>
    );
  },
},
{
  id: "mciInfo",
  header: "MCI Details",
  cell: ({ row }) => {
    const mciNumber = row.original.mciNumber || "";
    const mciState = row.original.mciState || "";

    return (
      <div className="flex flex-col leading-tight">
        {/* MCI Number */}
        <span className="font-medium">
          {mciNumber || "N/A"}
        </span>

        {/* MCI State */}
        <span className="text-xs text-gray-500">
          {mciState || "N/A"}
        </span>
      </div>
    );
  },
},

{
  id: "location",
  header: "Address",
  cell: ({ row }) => {
    const address = row.original.address || "";
    const city = row.original.city || "";
    const state = row.original.state || "";
    const country = row.original.country || "";

    const locationLine = [city, state, country]
      .filter(Boolean)
      .join(", ");

    return (
      <div className="flex flex-col leading-tight">
        {/* Address line */}
        <span className="font-medium">
          {address || "N/A"}
        </span>

        {/* City, State, Country */}
        <span className="text-xs text-gray-500">
          {locationLine || "N/A"}
        </span>
      </div>
    );
  },
},

    {
      id: "badge",
      header: "Download Badge",
      cell: ({ row }) => {
        const reg = row.original;
        return (
          <Button
            size="sm"
            disabled={loadingId === reg._id}
            className="flex items-center gap-2 bg-sky-700 hover:bg-sky-800 text-white"
            onClick={async () => {
              setLoadingId(reg._id);
              await generatePremiumBadgePNG(reg);
              setLoadingId(null);
            }}
          >
            <Download className="w-4 h-4" />
            {loadingId === reg._id
              ? "Generating Badge..."
              : "Download Badge"}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="p-4">
      {isLoading ? (
        <HeaderSkeleton />
      ) : (
        <>
          <h1 className="text-2xl font-bold">Summary</h1>
          <RegistrationSummaryCard />
        </>
      )}

       {isLoading ? (
  <FilterSkeleton />
) : (
      <div className="flex items-center gap-3 mt-6 mb-3">
        <label className="font-medium">Filter by Month:</label>

        <Select
          value={String(selectedMonth)}
          onValueChange={(value) =>
            setSelectedMonth(Number(value))
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Select Month" />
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

        <Select
          value={String(selectedYear)}
          onValueChange={(value) =>
            setSelectedYear(Number(value))
          }
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Select Year" />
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
      )}

      <h2 className="text-xl font-semibold my-3">
        Registrations for{" "}
        {new Date(selectedYear, selectedMonth).toLocaleString(
          "en-US",
          {
            month: "long",
            year: "numeric",
          }
        )}
      </h2>
        {isLoading ? (
  <TableSkeleton />
) : (
      <DataTable
        data={filteredRegistrations}
        columns={columns}
      />
      )}
    </div>
  );
}