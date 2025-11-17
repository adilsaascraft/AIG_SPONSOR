"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import * as XLSX from "xlsx";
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

export default function ConferenceRegistrationClient({
  eventId,
}: {
  eventId: string;
}) {
  const { data, isLoading, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher
  );
  const [loadingId] = useState<string | null>(null)
  const registrations = useMemo(() => data?.data ?? [], [data]);
  const eventName = data?.event?.name || "Event";

  // ✅ Replace the handleSuspend in ConferenceRegistrationClient with this
const handleSuspend = async (registration: any) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Unauthorized! Token not found.");

    // determine the new suspension state
    const newState = !registration.isSuspended;

    // PATCH request with explicit boolean in body
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/registrations/${registration._id}/suspension`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isSuspended: newState }), // ✅ must be boolean
      }
    );

    const result = await res.json();

    if (!res.ok) throw new Error(result.message || "Failed to update registration status");

    // ✅ Show toast based on new status
    if (newState) {
      toast.warning("Registration suspended successfully!", {
        description: getIndianFormattedDate(),
      });
    } else {
      toast.success("Registration reactivated successfully!", {
        description: getIndianFormattedDate(),
      });
    }

    // ✅ Refresh the data to reflect updated state
    mutate();

  } catch (err: any) {
    toast.error(err.message || "Something went wrong ❌");
  }
};


  // ✅ Export Function — XLSX only
  const handleExport = () => {
    try {
      if (!registrations.length) {
        toast.info("No registration data to export.");
        return;
      }

      const exportData = registrations.map((r: any) => ({
        RegistrationNumber: r.regNum,
        Name: r.name,
        Gender: r.gender,
        Email: r.email,
        Mobile: r.mobile,
        Address: r.address,
        City: r.city,
        State: r.state,
        Country: r.country,
        MealPreference: r.mealPreference,
        Category: r.registrationSlabId?.slabName ?? "",
        Amount: r.registrationSlabId?.amount ?? "",
        Suspended: r.isSuspended ? "Yes" : "No",
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Registrations");

      const date = new Date().toISOString().split("T")[0];
      const safeName = eventName.replace(/\s+/g, "").toUpperCase();
      const fileName = `${safeName}_${date}_Registrations.xlsx`;

      XLSX.writeFile(workbook, fileName);
      toast.success(`Exported successfully as ${fileName}`);
    } catch {
      toast.error("Export failed ❌");
    }
  };

  // ✅ Table Columns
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
      accessorKey: "regNum",
      header: sortableHeader("Registration No."),
      cell: ({ row }) => (
        <span className="font-semibold">{row.original.regNum}</span>
      ),
    },
    { accessorKey: "name", header: sortableHeader("Full Name") },
    { accessorKey: "gender", header: sortableHeader("Gender") },
    {
      accessorKey: "registrationSlabId.slabName",
      header: "Category",
      cell: ({ row }) => (
        <span>{row.original.registrationSlabId?.slabName || "Other"}</span>
      ),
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
    { accessorKey: "address", header: "Address" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "state", header: "State" },
    { accessorKey: "country", header: "Country" },
    { accessorKey: "mealPreference", header: "Meal Preference" },
    {
      accessorKey: "registrationSlabId.amount",
      header: "Amount Paid",
      cell: ({ row }) => (
        <span
        className={`font-semibold ${
        row.original.registrationSlabId?.amount > 0 ? "text-green-800" : "text-blue-700"
      }`}
    >
      ₹ {row.original.registrationSlabId?.amount || 0}
    </span>

      ),
    },
    {
      accessorKey: "isSuspended",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={`px-2 py-1 rounded-md text-sm font-medium ${
            row.original.isSuspended
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {row.original.isSuspended ? "Suspended" : "Active"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const reg = row.original;
        const isSuspended = reg.isSuspended;

        return (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                className={`${
                  isSuspended
                    ? "bg-green-700 hover:bg-green-800"
                    : "bg-red-700 hover:bg-red-800"
                }`}
                size="sm"
              >
                {isSuspended ? "Reactivate" : "Suspend"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-sm rounded-md border border-gray-300 p-5">
              {/* Header */}
              <AlertDialogHeader
                className={`${
                  isSuspended ? "bg-green-700" : "bg-red-700"
                } -mx-5 -mt-5 px-5 py-2 rounded-t-md`}
              >
                <AlertDialogTitle className="text-white text-base font-semibold">
                  Please Confirm
                </AlertDialogTitle>
              </AlertDialogHeader>

              {/* Main content */}
              <div className="mt-4 text-[15px] text-gray-800 leading-relaxed">
                <p>
                  This action will{" "}
                  {isSuspended ? (
                    <span className="font-semibold text-green-700">
                      reactivate
                    </span>
                  ) : (
                    <span className="font-semibold text-red-700">suspend</span>
                  )}{" "}
                  <span className="font-semibold">{reg.name}</span>’s
                  registration.
                </p>
                {!isSuspended && (
                  <p className="mt-3 text-red-700 text-sm italic">
                    Note: The attendee will be restricted from accessing event
                    features until reactivated.
                  </p>
                )}
              </div>

              {/* Footer buttons */}
              <AlertDialogFooter className="mt-6 flex justify-end space-x-3">
                <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-md px-4 py-2 text-sm font-medium">
                  Cancel
                </AlertDialogCancel>
               <AlertDialogAction
                disabled={loadingId === registrations._id}
                onClick={() => handleSuspend(reg)}
                className={`${
                  isSuspended ? "bg-green-700 hover:bg-green-800" : "bg-red-700 hover:bg-red-800"
                } text-white rounded-md px-4 py-2 text-sm font-medium`}
              >
                {loadingId === reg._id ? "Please wait..." : "Confirm"}
              </AlertDialogAction>

              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );
      },
    },
  ];

  // ✅ Loading & Error UI
  if (isLoading)
    return <EntitySkeleton title="Conference Registration Data" />;
  if (error)
    return (
      <div className="p-4 text-red-600">
        Failed to load registration data.
      </div>
    );

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Attendee Registration Data</h1>
        <Button
          className="bg-sky-800 hover:bg-sky-900"
          onClick={handleExport}
        >
          Export Data
        </Button>
      </div>

      <DataTable data={registrations} columns={columns} />
    </div>
  );
}

// ✅ Helper for sortable headers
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
