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


  // TABLE COLUMNS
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
      header: sortableHeader("Full Name"),
      accessorKey: "eventRegistrationId.name",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;
        const fullName = `${reg.prefix ? reg.prefix + " " : ""}${reg.name}`;
        return <span className="font-medium">{fullName}</span>;
      },
    },

    // 2️⃣ Contact Details
    {
      header: sortableHeader("Contact"),
      accessorKey: "eventRegistrationId.mobile",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;
        return (
          <div className="flex flex-col">
            <span className="font-semibold">{reg.mobile}</span>
            <span className="text-xs text-gray-600">{reg.email}</span>
          </div>
        );
      },
    },

    // 3️⃣ Category (slab placeholder)
    {
      id: "category",
      header: sortableHeader("Category"),
      accessorFn: (row) =>
        row.eventRegistrationId?.registrationSlabId?.slabName ?? "",
      cell: ({ row }) => {
        const reg = row.original.eventRegistrationId;

        const slabName =
          typeof reg.registrationSlabId === "object"
            ? reg.registrationSlabId.slabName
            : "N/A";

        return <span className="text-sm">{slabName}</span>;
      },
    },

    // 4️⃣ Date / Time
    {
      header: sortableHeader("Arrival Time"),
      accessorKey: "date",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.date}</span>
          <span className="text-xs text-gray-600">{row.original.time}</span>
        </div>
      ),
    },

    // 5️⃣ Pickup Point
    {
      header: sortableHeader("Pickup Point"),
      accessorKey: "pickupPoint",
      cell: ({ row }) => <span>{row.original.pickupPoint}</span>,
    },

    // 6️⃣ Pickup Point Type
    {
      header: sortableHeader("Pickup Type"),
      accessorKey: "pickupPointType",
      cell: ({ row }) => <span>{row.original.pickupPointType}</span>,
    },

    // 7️⃣ Drop Point
    {
      header: sortableHeader("Drop Point"),
      accessorKey: "dropPoint",
      cell: ({ row }) => <span>{row.original.dropPoint}</span>,
    },

    // 8️⃣ Agent Name (agentName + company)
    {
      header: sortableHeader("Agent"),
      accessorKey: "eventRegistrationId.travelAgentId.agentName",
      cell: ({ row }) => {
        const a = row.original.travelAgentId;
        return (
          <span className="font-medium">
            {a.agentName} {a.company ? `(${a.company})` : ""}
          </span>
        );
      },
    },

    // 9️⃣ Actions
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) return <EntitySkeleton title="Travel Agents" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Travels</h1>
        <div className="flex flex-col justify-between flex-row gap-2">
          <ExportCsvButton
            endpoint={`/api/sponsor/events/${eventId}/travel`}
            fileName={`Travel_Data`}
            transform={(res) => {
              const rows = res.data || [];

              return rows.map((t: any) => {
                const r = t.eventRegistrationId || {};
                const a = t.travelAgentId || {};

                return {
                  // 👤 Traveller Info
                  "Traveller Name": `${r.prefix || ""} ${r.name || ""}`.trim(),
                  "Gender": r.gender || "",
                  "Email": r.email || "",
                  "Mobile": r.mobile || "",

                  // 🏢 Travel Agent
                  "Agent Name": a.agentName || "",
                  "Company": a.company || "",
                  "Agent Email": a.email || "",
                  "Agent Mobile": a.mobile || "",

                  // 🚗 Travel Details
                  "Pickup Point": t.pickupPoint || "",
                  "Pickup Type": t.pickupPointType || "",
                  "Drop Point": t.dropPoint || "",

                  // ⏰ Travel Schedule
                  "Travel Date": t.date || "",
                  "Travel Time": t.time || "",
                };
              });
            }}
          />
          <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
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
