"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/DataTable";
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { summaryData as initialData } from "@/data/accomodation";
import { toast } from "sonner";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import AddEventRegistrationForm from "@/components/forms/AddEventRegistrationForm";

export default function AccomodationClientPage({
  eventId,
}: {
  eventId: string;
}) {
  // ---------------- STATE ----------------
  const [data, setData] = useState(initialData);

  const [viewMode, setViewMode] = useState<"table" | "email" | "form">("table");
  const [validatedUser, setValidatedUser] = useState<any | null>(null);
  const [validating, setValidating] = useState(false);

  // ---------------- SAVE ----------------
  const handleSave = (entry: any) => {
    setData((prev: any) => [...prev, entry]);
    setViewMode("table");
    setValidatedUser(null);
    toast.success("Accommodation added successfully");
  };

  // ---------------- EMAIL VALIDATION ----------------
  const validateEmail = async (email: string) => {
    try {
      setValidating(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/check-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({ email }),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        toast.error(result.message || "Validation failed");
        return;
      }

      setValidatedUser(result.data);
      setViewMode("form");

      toast.success(result.message);
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setValidating(false);
    }
  };

  // ---------------- RENDER ----------------
  return (
    <div>

      {/* -------- TABLE VIEW -------- */}
      {viewMode === "table" && (
        <>
          <div className="mb-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">All Accommodations</h1>

            <div className="flex gap-2">
              <ExportCsvButton
                endpoint={`/api/sponsor/event/${eventId}/accommodations`}
                fileName="Accommodation_List"
              />

              <Button
                onClick={() => setViewMode("email")}
                className="bg-sky-800 text-white"
              >
                + Add Accommodation
              </Button>
            </div>
          </div>

          <DataTable data={data} columns={columns(() => {}, () => {})} />
        </>
      )}

      {/* -------- EMAIL VIEW -------- */}
      {viewMode === "email" && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 p-6 rounded-md flex flex-col items-center gap-4">
            <h2 className="text-xl font-semibold">Verify Email</h2>

            <EmailValidationCard
              validating={validating}
              onValidate={validateEmail}
            />

            <Button variant="ghost" onClick={() => setViewMode("table")}>
              Back
            </Button>
          </div>
        </div>
      )}

      {/* -------- FORM VIEW -------- */}
      {viewMode === "form" && validatedUser && (
        <AddEventRegistrationForm
          user={validatedUser}
          onSave={handleSave}
          onBack={() => setViewMode("table")}
        />
      )}
    </div>
  );
}

// ---------------- EMAIL CARD ----------------
function EmailValidationCard({
  validating,
  onValidate,
}: {
  validating?: boolean;
  onValidate: (email: string) => void;
}) {
  const [email, setEmail] = useState("");

  const handleSubmit = () => {
    if (!email || !email.includes("@")) {
      toast.error("Enter valid email");
      return;
    }
    onValidate(email.trim());
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <Input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email"
        className="max-w-md bg-white"
      />

      <Button
        onClick={handleSubmit}
        disabled={validating}
        className="bg-sky-800 text-white"
      >
        {validating ? "Validating..." : "Validate"}
      </Button>
    </div>
  );
}