"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import AddEventRegistrationForm from "@/components/forms/AddEventRegistrationForm";


import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AttendeeRegistrationClient({ eventId }: { eventId: string }) {
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher
  );

  // list
  const registrations = useMemo(() => data?.data ?? [], [data]);

  // edit mode state
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);

  // DELETE handler
  const handleDelete = async (reg: any) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registration/${reg._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      toast.success("Registration deleted successfully!");
      mutate(); // refresh
    } catch (err: any) {
      toast.error(err.message || "Failed to delete registration.");
    }
  };

  // TABLE COLUMNS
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
      enableSorting: false,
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
    { accessorKey: "mealPreference", header: "Meal Pref." },

    {
      accessorKey: "registrationSlabId.amount",
      header: "Amount Paid",
      cell: ({ row }) => {
        const amt = row.original.registrationSlabId?.amount || 0;
        return (
          <span className={amt > 0 ? "text-green-700 font-semibold" : "text-blue-700"}>
            ₹ {amt}
          </span>
        );
      },
    },

    // ACTIONS — Edit + Delete
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const reg = row.original;

        return (
          <div className="flex gap-3">
            {/* EDIT BUTTON */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditData(reg);
                setEditMode(true);
              }}
              className="flex items-center gap-1"
            >
              <Edit size={16} />
              Edit
            </Button>

            {/* DELETE BUTTON */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="flex items-center gap-1">
                  <Trash2 size={16} />
                  Delete
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-lg font-semibold">
                    Delete Registration?
                  </AlertDialogTitle>
                </AlertDialogHeader>

                <p className="text-sm text-gray-600">
                  Are you sure you want to delete <strong>{reg.name}</strong>?
                </p>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => handleDelete(reg)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];

  // LOADING SCREEN
  if (isLoading) return <EntitySkeleton title="Attendee Registration Data" />;
  if (error) return <div className="p-4 text-red-600">Failed to load registration data.</div>;

  // ------------- RENDER ----------------
  return (
    <div className="bg-background text-foreground">

      {/* 🔹 EDIT MODE → SHOW FORM ONLY */}
      {editMode && editData ? (
        <div className="w-full p-4">

          <div className="flex items-center gap-2 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditMode(false);
                setEditData(null);
              }}
            >
              Back
            </Button>
          </div>
          <AddEventRegistrationForm
            mode="edit"
            eventId={eventId}
            defaultValues={editData}
            onSuccess={() => {
              setEditMode(false);
              setEditData(null);
              mutate(); // refresh list
            }}
          />
        </div>
      ) : (
        <>
          {/* 🔹 TABLE MODE */}
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Attendee Registration Data</h1>
          </div>

          <DataTable data={registrations} columns={columns} />
        </>
      )}
    </div>
  );
}

// SORTABLE HEADER HELPER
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
