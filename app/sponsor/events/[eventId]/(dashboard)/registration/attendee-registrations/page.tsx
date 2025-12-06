"use client";

import { useParams } from "next/navigation";
import AttendeeRegistrationClient from "@/components/clients/registration/AttendeeRegistrationClient";

export default function AttendeeRegistrationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AttendeeRegistrationClient eventId={eventId} />
    </div>
  );
}
