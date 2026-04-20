"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import AddAllTravelForm from "@/components/forms/travel/AddAllTravelForm";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "../../EntitySkeleton";


export default function AllTravelAgentsClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingAgent, setEditingAgent] = useState<any | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/travel`,
    fetcher
  );

  const travelData = useMemo(() => data?.data ?? [], [data]);

  const handleAdd = () => {
    setEditingAgent(null);
    setSheetOpen(true);
  };

  const handleEdit = (agent: any) => {
    setEditingAgent(agent);
    setSheetOpen(true);
  };

  const handleFormSaved = async () => {
    setSheetOpen(false);
    setEditingAgent(null);
    await mutate();
  };

const getReg = (row: any) => row.original?.eventRegistrationId ?? null;
const getAgent = (row: any) => row.original?.travelAgentId ?? null;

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
    enableHiding: false,
  },

  // 1️⃣ Full Name
  {
    header: sortableHeader("Attendee Name"),
    accessorKey: "eventRegistrationId.name",
    cell: ({ row }) => {
      const reg = getReg(row);

      if (!reg) {
        return <span className="text-muted-foreground">No Registration</span>;
      }

      const fullName = `${reg.prefix ? reg.prefix + " " : ""}${reg.name ?? "N/A"}`;

      return <span className="font-medium">{fullName}</span>;
    },
  },

  // 2️⃣ Contact
  {
    header: sortableHeader("Contact"),
    accessorKey: "eventRegistrationId.mobile",
    cell: ({ row }) => {
      const reg = getReg(row);

      if (!reg) {
        return <span className="text-muted-foreground">No Contact</span>;
      }

      return (
        <div className="flex flex-col">
          <span className="font-semibold">{reg.mobile ?? "N/A"}</span>
          <span className="text-xs text-gray-600">{reg.email ?? "N/A"}</span>
        </div>
      );
    },
  },

  // =========================
  // 🟦 ARRIVAL
  // =========================

  {
    header: sortableHeader("Arrival Time"),
    accessorKey: "arrivalPickupDate",
    cell: ({ row }) => {
      const d = row.original;

      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {d.arrivalPickupDate || "N/A"}
          </span>
          {d.arrivalPickupTime && (
            <span className="text-xs text-gray-600">
              {d.arrivalPickupTime}
            </span>
          )}
        </div>
      );
    },
  },

  {
    header: sortableHeader("Arrival Pickup"),
    accessorKey: "arrivalPickupPoint",
    cell: ({ row }) => (
      <span>{row.original?.arrivalPickupPoint ?? "N/A"}</span>
    ),
  },

  {
    header: sortableHeader("Arrival Type"),
    accessorKey: "arrivalPickupPointType",
    cell: ({ row }) => (
      <span>{row.original?.arrivalPickupPointType ?? "N/A"}</span>
    ),
  },

  {
    header: sortableHeader("Arrival Drop"),
    accessorKey: "arrivalDropOffPoint",
    cell: ({ row }) => (
      <span>{row.original?.arrivalDropOffPoint ?? "N/A"}</span>
    ),
  },

  // =========================
  // 🟩 DEPARTURE
  // =========================

  {
    header: sortableHeader("Departure Time"),
    accessorKey: "departurePickupDate",
    cell: ({ row }) => {
      const d = row.original;

      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {d.departurePickupDate || "N/A"}
          </span>
          {d.departurePickupTime && (
            <span className="text-xs text-gray-600">
              {d.departurePickupTime}
            </span>
          )}
        </div>
      );
    },
  },

  {
    header: sortableHeader("Departure Pickup"),
    accessorKey: "departurePickupPoint",
    cell: ({ row }) => (
      <span>{row.original?.departurePickupPoint ?? "N/A"}</span>
    ),
  },

  {
    header: sortableHeader("Departure Type"),
    accessorKey: "departurePickupPointType",
    cell: ({ row }) => (
      <span>{row.original?.departurePickupPointType ?? "N/A"}</span>
    ),
  },

  {
    header: sortableHeader("Departure Drop"),
    accessorKey: "departureDropOffPoint",
    cell: ({ row }) => (
      <span>{row.original?.departureDropOffPoint ?? "N/A"}</span>
    ),
  },

  // =========================
  // 🚗 AGENT
  // =========================

  {
    header: sortableHeader("Agent"),
    accessorKey: "travelAgentId.agentName",
    cell: ({ row }) => {
      const agent = getAgent(row);

      if (!agent) {
        return <span className="text-muted-foreground">No Agent</span>;
      }

      return (
        <span className="font-medium">
          {agent.agentName ?? "N/A"}{" "}
          {agent.company ? `(${agent.company})` : ""}
        </span>
      );
    },
  },
];

  if (isLoading) return <EntitySkeleton title="All Travel" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
  <h1 className="text-2xl font-bold">All Travels</h1>

  <div className="flex gap-2">
    {/* ✅ EXPORT CSV */}
    <ExportCsvButton
      endpoint={`/api/sponsor/events/${eventId}/travel`}
      fileName="Travel_List"
      transform={(res) => {
        const rows = res.data || [];

        return rows.map((r: any) => {
          const reg = r.eventRegistrationId || {};
          const agent = r.travelAgentId || {};

          return {
            // ✅ Registration
            regNum: reg.regNum,
            Name: `${reg.prefix || ""} ${reg.name || ""}`.trim(),
            Email: reg.email,
            Mobile: reg.mobile,
            Category: reg.registrationSlabId?.slabName || "",

            // ✅ Arrival
            ArrivalDate: r.arrivalPickupDate,
            ArrivalTime: r.arrivalPickupTime,
            ArrivalPickup: r.arrivalPickupPoint,
            ArrivalType: r.arrivalPickupPointType,
            ArrivalDrop: r.arrivalDropOffPoint,

            // ✅ Departure
            DepartureDate: r.departurePickupDate,
            DepartureTime: r.departurePickupTime,
            DeparturePickup: r.departurePickupPoint,
            DepartureType: r.departurePickupPointType,
            DepartureDrop: r.departureDropOffPoint,

            // ✅ Agent
            AgentName: agent.agentName,
            AgentCompany: agent.company,
            AgentMobile: agent.mobile,

            // ✅ Meta
            CreatedAt: r.createdAt
              ? new Date(r.createdAt).toLocaleString()
              : "",
          };
        });
      }}
    />

    <Button
      onClick={handleAdd}
      className="bg-sky-800 text-white hover:bg-sky-900"
    >
      + Add New Travel
    </Button>
  </div>
</div>

      {/* Table */}
      <DataTable data={travelData} columns={columns} />

      {/* Drawer Form */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingAgent ? "Edit Travel" : "Add New Travel"}
            </h2>
          </div>

          <AddAllTravelForm
            eventId={eventId}
            defaultValues={editingAgent || undefined}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// --- Sortable Header Helper ---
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
