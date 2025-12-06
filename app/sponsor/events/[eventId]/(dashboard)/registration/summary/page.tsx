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

/**
 * Premium Blue Vertical VIP badge generator + downloader (off-screen)
 *
 * - Badge is rendered into an off-screen container (#hidden-badge-container)
 * - QR code is generated via "qrcode" lib into a canvas then embedded as <img>
 * - toPng uses pixelRatio:3 and useShallowClone to avoid cropping and keep quality
 */

function getHiddenContainer() {
  let container = document.getElementById("hidden-badge-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "hidden-badge-container";
    // place well outside the viewport and make inaccessible
    Object.assign(container.style, {
      position: "fixed",
      top: "-9999px",
      left: "-9999px",
      width: "0px",
      height: "0px",
      overflow: "hidden",
      opacity: "0",
      pointerEvents: "none",
      zIndex: "-99999",
    });
    document.body.appendChild(container);
  }
  return container;
}

async function generatePremiumBadgePNG(registration: any) {
  try {
    const event = registration?.eventId || {};
    const container = getHiddenContainer();
    container.innerHTML = "";

    // badge width/height
    const badgeWidth = 520; // wider for nicer layout
    const badgePadding = 28;

    // create wrapper node (badge DOM)
    const wrapper = document.createElement("div");
    wrapper.style.width = `${badgeWidth}px`;
    wrapper.style.boxSizing = "border-box";
    wrapper.style.padding = "0";
    wrapper.style.margin = "0";
    wrapper.style.display = "block";
    wrapper.style.background = "#fff";
    container.appendChild(wrapper);

// Event Start and End Date
  function parseDDMMYYYY(dateStr: string) {
  if (!dateStr) return null;
  const [day, month, year] = dateStr.split("/").map(Number);
  return new Date(year, month - 1, day);
}

const startDateObj = parseDDMMYYYY(event?.startDate);
const endDateObj = parseDDMMYYYY(event?.endDate);

const start = startDateObj ? getIndianFormattedDate(startDateObj) : "Invalid Date";
const end = endDateObj ? getIndianFormattedDate(endDateObj) : "Invalid Date";


    // Build HTML for Vertical VIP Premium badge (inline styles to keep rendering self-contained)
    const nameEsc = (registration.name || "Attendee").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const prefixEsc = (registration.prefix || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const regNumEsc = (registration.regNum || `REG-${registration._id || ""}`).replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const eventNameEsc = (event?.eventName || "Event").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const html = `
      <div id="badge-root" style="
        width: ${badgeWidth}px;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 18px 40px rgba(10,25,47,0.12);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
        color: #0b1826;
        background: linear-gradient(180deg, #ffffff 0%, #ffffff 55%, #f8fbff 100%);
        border: 1px solid rgba(15, 35, 70, 0.06);
      ">
        <!-- Top blue gradient header -->
        <div style="background: linear-gradient(90deg, #0b4b8c 0%, #1e66d0 100%); padding: 28px 24px; text-align:center;">
          <div style="font-size:22px; font-weight:700; color: #ffffff; line-height:1;">
            ${prefixEsc ? prefixEsc + " " : ""}${nameEsc}
          </div>
          <div style="font-size:14px; color: rgba(255,255,255,0.9); margin-top:6px;">
            Reg No: <span style="font-weight:800">${regNumEsc}</span>
          </div>
        </div>

        <!-- QR area -->
        <div style="padding: 28px 30px 20px 30px; text-align:center;">
          <div style="
            display:inline-block;
            background: #ffffff;
            border-radius: 16px;
            padding: 18px;
            box-shadow: 0 8px 18px rgba(6,14,30,0.06);
            border: 1px solid rgba(12,28,56,0.04);
          ">
            <img id="badge-qr" style="display:block; width:220px; height:220px;" />
          </div>
        </div>

        <!-- Event info -->
        <div style="padding: 8px 34px 18px 34px; text-align:center;">
          <div style="font-size:18px; font-weight:800; color:#08203a; letter-spacing:0.6px;">
            ${eventNameEsc}
          </div>
          <div style="font-size:13px; color:#4b5563; margin-top:8px;">
            ${start} — ${end}
          </div>
        </div>

       <!-- VIP ribbon -->
<div style="margin: 18px 30px 30px 30px; text-align:center;">
  <div style="
    display:inline-block;
    width:100%;
    border-radius:999px;
    padding:12px 18px;
    background: linear-gradient(90deg, #0041C2 0%, #0066FF 100%);
    color:white;
    font-weight:800;
    font-size:16px;
    box-shadow: 0 10px 24px rgba(0, 60, 140, 0.18);
    letter-spacing: 1px;
    text-transform: uppercase;
  ">
    Sponsor
  </div>
</div>


        <!-- footer small note -->
        <div style="padding: 0 24px 28px 24px; text-align:center; color:#6b7280; font-size:12px;">
          Scan QR code for verification • Valid only for event entry
        </div>
      </div>
    `;

    wrapper.innerHTML = html;

    // Generate QR code (regNum only)
    const QRCode = (await import("qrcode")).default;
    const canvas = document.createElement("canvas");
    await QRCode.toCanvas(canvas, regNumEsc, { width: 600, margin: 1 });

    const qrImg = wrapper.querySelector("#badge-qr") as HTMLImageElement;
    if (!qrImg) throw new Error("QR image target not found");
    qrImg.src = canvas.toDataURL("image/png");

    // Wait a tick for fonts/layout to settle
    await new Promise((res) => setTimeout(res, 250));

    // Get badge node
    const badgeNode = wrapper.querySelector("#badge-root") as HTMLElement;
    if (!badgeNode) throw new Error("Badge node missing");

    // Convert to PNG (high quality)
    const dataUrl = await toPng(badgeNode, {
      quality: 1,
      pixelRatio: 3,
      backgroundColor: "#ffffff",
    });

    // Trigger download
    const cleanedName = (registration.name || "user").replace(/\s+/g, "_").toLowerCase();
    const fileName = `${cleanedName}_${regNumEsc}_badge.png`;

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    // cleanup
    wrapper.remove();
    // keep container as-is (reused) or you can empty:
    container.innerHTML = "";
    toast.success("Badge downloaded");
  } catch (err: any) {
    console.error("Badge generation error:", err);
    toast.error("Failed to generate badge. See console for details.");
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

      {/* Month Filter */}
      <div className="flex items-center gap-3 mt-6 mb-3">
        <label className="font-medium">Filter by Month:</label>

        <select className="border p-1 rounded-lg" value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
          {Array.from({ length: 12 }).map((_, i) => (
            <option key={i} value={i}>
              {new Date(2025, i, 1).toLocaleString("en-US", { month: "long" })}
            </option>
          ))}
        </select>

        <select className="border p-1 rounded-lg" value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
          {[2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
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
