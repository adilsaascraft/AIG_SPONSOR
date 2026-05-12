"use client";

import { useParams } from "next/navigation";
import TransferredTravelClient from "@/components/clients/travel/TransferredTravelClient";

export default function TransferredTravelPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <TransferredTravelClient eventId={eventId} />
    </div>
  );
}
