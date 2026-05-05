"use client";

import { useParams } from "next/navigation";
import AddAccomodationClient from "@/components/clients/accomodation/AddAccomodationClient";

export default function AddAccomodationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AddAccomodationClient eventId={eventId} />
    </div>
  );
}
