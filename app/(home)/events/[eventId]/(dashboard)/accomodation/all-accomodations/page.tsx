"use client";

import { useParams } from "next/navigation";
import AccomodationClientPage from "@/components/clients/accomodation/AccomodationClientPage";

export default function AccomodationPage() {
  const { eventId } = useParams();

  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AccomodationClientPage eventId={eventId} />
    </div>
  );
}