"use client"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
   DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type RegistrationSummaryHeader = {
  id: string
  regNo: string
  name: string
  email: string
  mobile: string
  city: string
}

export const columns = (
  onDelete: (id: string) => void,
  onEdit?: (row: RegistrationSummaryHeader) => void
): ColumnDef<RegistrationSummaryHeader>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "regNo",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Registration Number
        <ArrowUpDown className="h-4 w-4 ml-2" />
      </Button>
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Name
        <ArrowUpDown className="h-4 w-4 ml-2" />
      </Button>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Email
        <ArrowUpDown className="h-4 w-4 ml-2" />
      </Button>
    ),
  },
  {
    accessorKey: "mobile",
    header: "Mobile No.",
  },

  {
    accessorKey: "city",
    header: "City",
  },
  {
    id: "actions",
    header: "Action",
    cell: ({ row }) => {
      const data = row.original;

      return (
        <AlertDialog>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
        size="icon"
      >
        <MoreHorizontal />
        <span className="sr-only">Open menu</span>
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" className="w-32">
      <DropdownMenuItem onClick={() => onEdit?.(row.original)}>
        Edit
      </DropdownMenuItem>
      <DropdownMenuSeparator />

      <AlertDialogTrigger asChild>
        <DropdownMenuItem className="text-red-600 focus:bg-red-100 hover:bg-red-50">
          Delete
        </DropdownMenuItem>
      </AlertDialogTrigger>
    </DropdownMenuContent>
  </DropdownMenu>

  <AlertDialogContent className="max-w-sm rounded-md border border-gray-300 p-5">
    <AlertDialogHeader className="bg-[#00558c] -mx-5 -mt-5 px-5 py-2 rounded-t-md">
      <AlertDialogTitle className="text-white text-base font-semibold">
        Please confirm
      </AlertDialogTitle>
    </AlertDialogHeader>

    <div className="mt-4 text-[15px] text-gray-800 leading-relaxed">
      <p>
        Are you sure you want to delete this registration permanently?
      </p>
      <p className="mt-3 text-red-600 text-sm italic">
        Note: Registration cancellation email will be auto sent to attendee.
        Registration Number and QR will not be active during the event.
      </p>
    </div>

    <AlertDialogFooter className="mt-6 flex justify-end space-x-3">
      <AlertDialogCancel className="bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-md px-4 py-2 text-sm font-medium">
        No
      </AlertDialogCancel>
      <AlertDialogAction
        onClick={() => {
          onDelete(data.id);
          toast.success("Deleted successfully", {
            description: `${data.name}'s record has been removed.`,
          });
        }}
        className="bg-[#00558c] hover:bg-[#004776] text-white rounded-md px-4 py-2 text-sm font-medium"
      >
        Yes, Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>

      );
    },
    enableSorting: false,
    enableHiding: false,
  },
];

