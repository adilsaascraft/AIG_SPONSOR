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
import { formatExcelDate, formatExcelDateOnly, formatExcelTimeOnly, getIndianFormattedDate } from "@/lib/formatIndianDate";
import { toast } from "sonner";
import { ExportCsvButton } from "@/components/ExportCsvButton";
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
import { CheckCircle, XCircle } from "lucide-react";
import { Span } from "next/dist/trace";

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

 const accData = useMemo(() => {
  return data?.data ?? [];
}, [data]);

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
      id: 'select',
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
    // Primary Attendee Name
    {
      header: 'Primary Attendee',
      cell: ({ row }) => {
        const primary = row.original.eventRegistrationId

        return (
          <div>
            <div className="font-medium">{primary?.name || 'N/A'}</div>

            <div className="text-xs text-gray-500">
              {primary?.regNum || 'N/A'}
            </div>
          </div>
        )
      },
    },

    // Primary Attendee Contact Details
    {
      header: 'Contact Details',
      cell: ({ row }) => {
        const primary = row.original.eventRegistrationId

        return (
          <div>
            <div className="font-medium">{primary?.email || 'N/A'}</div>

            <div className="text-xs text-gray-500">
              {primary?.mobile || 'N/A'}
            </div>
          </div>
        )
      },
    },

    // Secondary Attendee Name
    {
      header: 'Secondary Attendee',
      cell: ({ row }) => {
        const secondary = row.original.otherEventRegistrationId

        if (row.original.roomType !== 'Twin Sharing' || !secondary) {
          return <span className="text-muted-foreground">N/A</span>
        }

        return (
          <div className="space-y-1">
            <div className="font-medium text-sky-700">
              {secondary?.name || 'N/A'}
            </div>

            <div className="text-xs text-gray-500">
              {secondary?.regNum || 'N/A'}
            </div>

            <span className="inline-block text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">
              Secondary Attendee
            </span>
          </div>
        )
      },
    },

    // Secondary Attendee Contact Details
    {
      header: 'Contact Details',
      cell: ({ row }) => {
        const secondary = row.original.otherEventRegistrationId

        if (row.original.roomType !== 'Twin Sharing' || !secondary) {
          return <span className="text-muted-foreground">N/A</span>
        }

        return (
          <div>
            <div className="font-medium">{secondary?.email || 'N/A'}</div>

            <div className="text-xs text-gray-500">
              {secondary?.mobile || 'N/A'}
            </div>
          </div>
        )
      },
    },

    // Hotel
    {
      header: 'Hotel Name',
      cell: ({ row }) => row.original.hotelId?.hotelName,
    },

    {
      header: 'Room Category',
      cell: ({ row }) => {
        const category = row.original.roomCategoryId

        return (
          category?.roomCategoryName || (
            <span className="text-muted-foreground">N/A</span>
          )
        )
      },
    },

    // Room Type
    {
      header: 'Room Type',
      accessorKey: 'roomType',
    },

    // Guest
    {
      header: 'Guest Name',
      cell: ({ row }) =>
        row.original.guestName || <span className="text-gray-500">N/A</span>,
    },

    // Checkin
    {
      header: 'Check-in',
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkinDateTime)),
    },

    // Checkout
    {
      header: 'Check-out',
      cell: ({ row }) =>
        getIndianFormattedDate(new Date(row.original.checkoutDateTime)),
    },

    {
      header: 'Quota Used For This Booking',
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center font-semibold">
            {row.original.accomodationDays?.length || 0}
          </div>
        )
      },
    },

    {
      header: 'Transferred Acoomodation',
      accessorKey: 'isAssignedAccomodationService',
      cell: ({ row }) => {
        const assigned = row.original?.isAssignedAccomodationService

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
        )
      },
    },

    // Actions
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const isRemoving = removingId === row.original._id

        return (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                className="bg-sky-800 hover:bg-sky-900"
              >
                Remove
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Accommodation?</AlertDialogTitle>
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
                  {isRemoving ? 'Removing...' : 'Yes, Remove'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      },
    },
  ]

  if (isLoading) return <EntitySkeleton title="Accommodation" />;

  return (
    <div>
      {/* Header */}
     <div className="flex justify-between items-center mb-4">
  <h1 className="text-2xl font-bold">All Accommodations</h1>

  <div className="flex gap-2">
    {/* ✅ CSV EXPORT */}
    <ExportCsvButton
      endpoint={`/api/sponsor/events/${eventId}/accomodation`}
      fileName="Accommodation_List"
      transform={(res) => {
        const rows = res.data || [];

        return rows.map((r: any) => {
          const primary = r.eventRegistrationId || {};
          const secondary = r.otherEventRegistrationId || {};
          const hotel = r.hotelId || {};

          return {
            // ✅ Primary Attendee
            PrimaryRegNo: primary.regNum,
            PrimaryName: `${primary.prefix || ''} ${primary.name || ''}`.trim(),
            PrimaryEmail: primary.email,
            PrimaryMobile: primary.mobile,

            // ✅ Secondary Attendee
            SecondaryRegNo: secondary.regNum || '',
            SecondaryName: secondary.name
              ? `${secondary.prefix || ''} ${secondary.name || ''}`.trim()
              : '',
            SecondaryEmail: secondary.email || '',
            SecondaryMobile: secondary.mobile || '',

            // ✅ Hotel
            HotelName: hotel.hotelName || '',
            StandardCheckinTime: hotel.checkinTime || '',
            StandardCheckoutTime: hotel.checkoutTime || '',

            // ✅ Room
            RoomCategory: r.roomCategoryId?.roomCategoryName || '',
            RoomType: r.roomType || '',
            GuestName: r.guestName || '',
            UsedQuota: r.usedQuota || 0,

            

            // ✅ Stay
            CheckinDate: formatExcelDateOnly(r.checkinDateTime),
            CheckinTime: formatExcelTimeOnly(r.checkinDateTime),

            CheckoutDate: formatExcelDateOnly(r.checkoutDateTime),
            CheckoutTime: formatExcelTimeOnly(r.checkoutDateTime),

            // ✅ Accommodation Days
            AccommodationDays: (r.accomodationDays || [])
              .map((d: any) => d.date)
              .join(', '),

            // ✅ Meta
            CreatedAt: formatExcelDate(r.createdAt),
          }
        });
      }}
    />

    <Button
      onClick={() => setSheetOpen(true)}
      className="bg-sky-800 text-white hover:bg-sky-900"
    >
      + Add Accommodation
    </Button>
  </div>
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