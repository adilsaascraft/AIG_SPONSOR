"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "../../EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

import AddAccomodationForm from "@/components/forms/accomodation/AddAccomodationForm";

export default function AddAccommodationClient({
  eventId,
}: {
  eventId: string;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // --------------------------
  // GET DATA
  // --------------------------
  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation`,
    fetcher
  );

  const accData = useMemo(() => data?.data ?? [], [data]);

  // --------------------------
  // DELETE HANDLER (OUTSIDE)
  // --------------------------
  const handleDelete = async (row: any) => {
    try {
      setRemovingId(row._id);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/accomodation/${row._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Delete failed");
      }

      toast.success("Accommodation removed successfully");
      await mutate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRemovingId(null);
    }
  };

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

    // Actions
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const isRemoving = removingId === row.original._id;

        return (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="bg-sky-800 hover:bg-sky-900">
                Remove
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Remove Accommodation?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove booking and free your quota.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel disabled={isRemoving}>
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={() => handleDelete(row.original)}
                  disabled={isRemoving}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isRemoving ? "Removing..." : "Yes, Remove"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );
      },
    },
  ];

  if (isLoading) return <EntitySkeleton title="Accommodation" />;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Accommodation</h1>

        <Button
          onClick={() => setSheetOpen(true)}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Accommodation
        </Button>
      </div>

      {/* Table */}
      <DataTable data={accData} columns={columns} />

      {/* Drawer */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              Add Accommodation
            </h2>
          </div>

          <AddAccomodationForm
            eventId={eventId}
            onSave={async () => {
              setSheetOpen(false);
              await mutate();
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}