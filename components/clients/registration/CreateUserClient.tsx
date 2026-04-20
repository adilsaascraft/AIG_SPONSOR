"use client";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import { useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

import AddUserForm from "@/components/forms/registration/AddUserForm";
import { DataTable } from "@/components/DataTable";
import { UserFormValues } from "@/validations/registrationSchema";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";

export default function UserClient() {
  const [sheetOpen, setSheetOpen] = useState(false);

  // Fetch users list (GET API)
  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/users`,
    fetcher
  );

  const users = useMemo(() => data?.users ?? [], [data]);

  // Add
  const handleAdd = () => {
    setSheetOpen(true);
  };

  // ✅ Save (ONLY UI UPDATE — NO API CALL)
  const handleSave = async (
    newUser: UserFormValues & { _id?: string }
  ) => {
    try {
      // 🔥 Optimistic update (instant table update)
      mutate(
        (prev: any) => ({
          ...prev,
          users: [newUser, ...(prev?.users || [])],
        }),
        false
      );

      setSheetOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    }
  };

  const columns: ColumnDef<UserFormValues & { _id: string }>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(!!value)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) =>
            row.toggleSelected(!!value)
          }
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "fullName",
      header: sortableHeader("Attendee Name"),
      cell: ({ row }) => {
        const prefix = row.original.prefix || "";
        const name = row.original.name || "";
        return `${prefix} ${name}`.trim();
      },
      sortingFn: (rowA, rowB) => {
        const a = `${rowA.original.prefix || ""} ${rowA.original.name || ""}`.trim();
        const b = `${rowB.original.prefix || ""} ${rowB.original.name || ""}`.trim();
        return a.localeCompare(b);
      },
    },

    { accessorKey: "affiliation", header: sortableHeader("Affiliation") },
    { accessorKey: "email", header: sortableHeader("Email") },
    { accessorKey: "mobile", header: sortableHeader("Mobile") },
    { accessorKey: "country", header: sortableHeader("Country") },
  ];

  // Loading UI
  if (isLoading) return <EntitySkeleton title="Your Users" />;

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">User Created By Sponsor ({data?.count ?? 0})</h1>

        <div className="flex gap-2">
          {/* CSV Export */}
          <ExportCsvButton
            endpoint="/api/sponsor/users"
            fileName="All_Users"
            transform={(res) =>
              res.users.map((user: any) => ({
                Name: `${user.prefix || ""} ${user.name || ""}`.trim(),
                Email: user.email,
                Mobile: user.mobile,
                Designation: user.designation,
                Affiliation: user.affiliation,
                Address: user.address,
                Gender: user.gender,
                City: user.city,
                State: user.state,
                Country: user.country,
                Pincode: user.pincode,
                Department: user.department,
                "MCI Registered": user.mciRegistered,
                "MCI Number": user.mciNumber,
                "MCI State": user.mciState,
                Role: user.role,
                Status: user.status,
                "Created At": user.createdAt
                  ? new Date(user.createdAt).toLocaleString()
                  : "",
              }))
            }
          />

          {/* Add Button */}
          <Button
            onClick={handleAdd}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            + Add New User
          </Button>
        </div>
      </div>

      {/* Table */}
      <DataTable data={users} columns={columns} />

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">Add User</h2>
          </div>

          <AddUserForm onSave={handleSave} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Sortable Header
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