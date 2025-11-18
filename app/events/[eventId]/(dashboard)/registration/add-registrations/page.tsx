"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { z } from "zod";
import AddEventRegistrationForm from "@/components/forms/AddEventRegistrationForm";

const emailSchema = z.string().trim().email("Please enter a valid email address");

export default function AddRegistrationPage() {
  const { eventId } = useParams();

  const [email, setEmail] = useState("");
  const [validated, setValidated] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleValidate = async () => {
    try {
      setLoading(true);

      // 1️⃣ Client-side validation
      const parsed = emailSchema.safeParse(email);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("token");
      const loadingToast = toast.loading("Checking email...");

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
      toast.dismiss(loadingToast);

      if (result.success === true) {
        toast.error("Email already registered for this event");
        setValidated(false);
      } else {
        toast.success("Email validated! Proceed to registration.");
        setValidated(true);
      }
    } catch (err) {
      toast.error("Server error, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">

      {/* ✅ STEP-1 only: show H1 */}
      {!validated && (
        <h1 className="text-2xl font-semibold">Add Registration</h1>
      )}

      {/* STEP 1 — EMAIL VALIDATION */}
      {!validated && (
        <Card className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4">
          <p className="text-center text-sm md:text-base">
            Before proceeding, please enter the email ID to avoid duplicate registrations.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full justify-center">
            <Input
              type="email"
              placeholder="Enter Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="max-w-xs bg-white"
            />

            <Button
              onClick={handleValidate}
              disabled={loading}
              className="bg-sky-800 hover:bg-sky-900"
            >
              {loading ? "Validating..." : "Validate"}
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2 — SHOW FORM (hide H1 here completely) */}
      {validated && (
        <AddEventRegistrationForm
          eventId={eventId as string}
          mode="create"
          defaultValues={{ email }}
        />
      )}
    </div>
  );
}
