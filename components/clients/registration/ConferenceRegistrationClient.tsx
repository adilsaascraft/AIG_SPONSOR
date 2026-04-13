"use client";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import { useMemo, useState } from "react";
import useSWR from "swr";
import AddEventRegistrationForm from "@/components/forms/registration/AddEventRegistrationForm";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, Edit } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "@/components/EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { Input } from "@/components/ui/input";

export default function ConferenceRegistrationClient({
  eventId,
}: {
  eventId: string;
}) {
  // viewMode: 'table' | 'email' | 'form'
  const [viewMode, setViewMode] = useState<"table" | "email" | "form">("table");
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingRegistration, setEditingRegistration] = useState<any | null>(null);
  const [prefillEmail, setPrefillEmail] = useState<string | null>(null);
  const [validatingEmail, setValidatingEmail] = useState(false);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher
  );

  const registrations = useMemo(() => data?.data ?? [], [data]);
  const eventName = data?.event?.name || "Event";

  // ---------------- Handlers ----------------

  const handleAdd = () => {
    setFormMode("create");
    setEditingRegistration(null);
    setPrefillEmail(null);
    setViewMode("email");
  };

  const handleEdit = (rowData: any) => {
  setFormMode("edit");

  // 🔹 MAP DYNAMIC
  const dynamic: Record<string, any> = {};
  (rowData.dynamicFormAnswers || []).forEach((item: any) => {
    dynamic[item.id] = item.value;
  });

  // 🔹 MAP SLAB ADDITIONAL
  const slabFields: Record<string, any> = {};
  (rowData.additionalAnswers || []).forEach((item: any) => {
    slabFields[item.id] = item.value;
  });

  setEditingRegistration({
    userId: rowData.userId || "",

    // 🔹 Static
    prefix: rowData.prefix || "",
    name: rowData.name || "",
    email: rowData.email || "",
    mobile: rowData.mobile || "",
    gender: rowData.gender || "",
    affiliation: rowData.affiliation || "",
    designation: rowData.designation || "",
    department: rowData.department || "",

    address: rowData.address || "",
    country: rowData.country || "",
    state: rowData.state || "",
    city: rowData.city || "",
    pincode: rowData.pincode || "",

    mciRegistered: rowData.mciRegistered || "no",
    mciNumber: rowData.mciNumber || "",
    mciState: rowData.mciState || "",

    mealPreference: rowData.mealPreference || "",

    // 🔥 IMPORTANT
    dynamic,

    slab: {
      slabId: rowData.registrationSlabId?._id || "",
      amount: rowData.registrationSlabId?.amount || 0,
      fields: slabFields,
    },
  });

  setPrefillEmail(null);
  setViewMode("form");
};

  const handleFormSuccess = async (message?: string) => {
    if (message) toast.success(message);
    setEditingRegistration(null);
    setPrefillEmail(null);
    setViewMode("table");
    await mutate();
  };

  // ---------------- EMAIL VALIDATION (FINAL FIX) ----------------

  const validateEmailAndOpenForm = async (email: string) => {
    try {
      setValidatingEmail(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/check-user-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data?.message || "Email validation failed.");
        return;
      }

      if (data.exists && data.user) {
        const user = data.user;

        setEditingRegistration({
          userId: user._id,

          // 🔹 Basic
          prefix: user.prefix ?? "",
          name: user.name ?? "",
          email: user.email ?? "",
          mobile: user.mobile ?? "",
          gender: user.gender ?? "",

          // 🔹 Professional
          affiliation: user.affiliation ?? "",
          designation: user.designation ?? "",
          department: user.department ?? "",

          // 🔹 Address
          address: user.address ?? "",
          country: user.country ?? "",
          state: user.state ?? "",
          city: user.city ?? "",
          pincode: user.pincode ?? "",

          // 🔹 Medical (NEW)
          mciRegistered: user.mciRegistered ?? "no",
          mciNumber: user.mciNumber ?? "",
          mciState: user.mciState ?? "",
        });

        toast.success(data.message || "User found. Details auto-filled.");

        setFormMode("create");
        setPrefillEmail(user.email);
        setViewMode("form");

        return;
      }

      if (!data.exists) {
        toast.error(
          data.message || "No user found with this email. Please create a new user."
        );
        return;
      }
    } catch (error: any) {
      console.error("Email validation error:", error);
      toast.error("Something went wrong while validating email.");
    } finally {
      setValidatingEmail(false);
    }
  };


  // ------------- Table Columns ----------------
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
          className={`font-semibold ${row.original.registrationSlabId?.amount > 0 ? "text-green-800" : "text-blue-700"
            }`}
        >
          ₹ {row.original.registrationSlabId?.amount || 0}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const reg = row.original;
        return (
          <div className="flex items-center gap-2">
            {/* EDIT BUTTON (new) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(reg)}
              className="flex items-center gap-2"
            >
              <Edit size={14} />
              Edit
            </Button>
          </div>
        );
      },
    },
  ];

  // Loading & error
  if (isLoading) return <EntitySkeleton title="Conference Registration Data" />;
  // if (error) return <div className="p-4 text-red-600">Failed to load registration data.</div>;

  // ------------- Render different views ----------------
  return (
    <div className="bg-background text-foreground">
      {/* HEADER + ACTIONS (TABLE ONLY) */}
      {viewMode === "table" && (
        <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center">
          <h1 className="text-2xl font-bold mb-3 md:mb-0">All Registrations</h1>

          <div className="flex flex-col justify-between flex-row gap-2">
            <ExportCsvButton
              endpoint={`/api/sponsor/event/${eventId}/registrations`}
              fileName={`${eventName.replace(/\s+/g, "_")}_Registration`}
              transform={(res) => {
                const rows = res.data || [];

                return rows.map((r: any) => {
                  // 🔹 Dynamic Form Answers
                  const dynamicAnswers: Record<string, any> = {};
                  (r.dynamicFormAnswers || []).forEach((item: any) => {
                    let value = item.value;

                    if (Array.isArray(value)) {
                      value = value.join(", ");
                    }

                    dynamicAnswers[item.label] = value || "";
                  });

                  // 🔹 Additional Answers
                  const additionalAnswers: Record<string, any> = {};
                  (r.additionalAnswers || []).forEach((item: any) => {
                    let value = item.value;

                    if (Array.isArray(value)) {
                      value = value.join(", ");
                    }

                    // if file exists → use fileUrl
                    if (item.fileUrl) {
                      value = item.fileUrl;
                    }

                    additionalAnswers[item.label] = value || "";
                  });

                  return {
                    // ✅ Basic Fields
                    regNum: r.regNum,
                    prefix: r.prefix,
                    name: r.name,
                    gender: r.gender,
                    email: r.email,
                    mobile: r.mobile,
                    designation: r.designation,
                    affiliation: r.affiliation,
                    mealPreference: r.mealPreference,
                    country: r.country,
                    city: r.city,
                    state: r.state,
                    address: r.address,
                    pincode: r.pincode,
                    mciNumber: r.mciNumber,
                    mciState: r.mciState,
                    department: r.department,
                    alternateEmail: r.alternateEmail,
                    alternateMobile: r.alternateMobile,

                    // ✅ Slab
                    "Slab Name": r.registrationSlabId?.slabName || "",
                    Amount: r.registrationSlabId?.amount || "",

                    // ✅ Flags
                    spotRegistration: r.spotRegistration,
                    isPaid: r.isPaid,
                    regNumGenerated: r.regNumGenerated,
                    isSuspended: r.isSuspended,
                    registrationType: r.registrationType,

                    // ✅ Dynamic + Additional (flattened)
                    ...dynamicAnswers,
                    ...additionalAnswers,

                    // ✅ Date
                    createdAt: r.createdAt
                      ? new Date(r.createdAt).toLocaleString()
                      : "",
                  };
                });
              }}
            />
            <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">+ Add Registration</Button>
          </div>
        </div>
      )}

      {/* --------- VIEW: EMAIL VALIDATION (full page) --------- */}
      {viewMode === "email" && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">Add Registration — Verify Email</h2>
            <p className="text-center text-sm md:text-base">Enter the attendee email to check duplicates and prefill data if available.</p>

            <EmailValidationCard
              validating={validatingEmail}
              onValidate={(email) => validateEmailAndOpenForm(email)}
            />
            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode("table")}>Back to table</Button>
            </div>
          </div>
        </div>
      )}

      {/* --------- VIEW: FORM (full page) --------- */}
      {viewMode === "form" && (
        <div className="p-4 w-full">

          {/* Header Row */}
          <div className="flex mb-4 items-center w-full">

            {/* Left: Back button */}
            <div className="flex-1">
              <Button
                variant="ghost"
                onClick={() => {
                  setViewMode("table");
                  setEditingRegistration(null);
                  setPrefillEmail(null);
                }}
              >
                Back
              </Button>
            </div>

            {/* Center: Title */}
            <div className="flex-1 text-center">
              <h2 className="text-xl font-semibold">
                {formMode === "edit" ? "Edit Registration" : "Add Registration"}
              </h2>
            </div>

            {/* Right: Empty flex item to keep title centered */}
            <div className="flex-1"></div>
          </div>

          <AddEventRegistrationForm
            key={editingRegistration?.userId || "new"} // 🔥 important
            eventId={eventId}
            mode={formMode === "edit" ? "edit" : "create"}
            defaultValues={editingRegistration ?? undefined}
            disableEmail={!!prefillEmail}
            onSuccess={async (msg?: string) => handleFormSuccess(msg)}
          />
        </div>
      )}


      {/* --------- VIEW: TABLE (default) --------- */}
      {viewMode === "table" && (
        <div>
          <DataTable data={registrations} columns={columns} />
        </div>
      )}
    </div>
  );
}

// ---------------- Helper components / functions ----------------

function EmailValidationCard({ validating, onValidate }: { validating?: boolean; onValidate: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const validateAndProceed = () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    onValidate(email.trim());
  };

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter attendee email" className="max-w-md bg-white" />
      <div className="flex gap-2">
        <Button onClick={validateAndProceed} disabled={validating} className="bg-sky-800 text-white hover:bg-sky-900">{validating ? "Validating..." : "Validate"}</Button>
      </div>
    </div>
  );
}

// Helper for sortable headers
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
