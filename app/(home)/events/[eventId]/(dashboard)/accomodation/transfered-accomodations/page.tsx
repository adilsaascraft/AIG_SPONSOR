"use client";

import { useParams } from "next/navigation";
import TransferredAccomodationClient from "@/components/clients/accomodation/TransferredAccomodationClient";

export default function TransferredAccomodationPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <TransferredAccomodationClient eventId={eventId} />
    </div>
  );
}
