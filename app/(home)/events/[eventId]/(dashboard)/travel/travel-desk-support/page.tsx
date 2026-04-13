"use client";

import { useParams } from "next/navigation";
import AllTravelAgent from "@/components/clients/travel/AllTravelAgent";

export default function AllTravelAgentPage() {
  const { eventId } = useParams();
  if (!eventId || Array.isArray(eventId)) return null;

  return (
    <div className="p-4">
      <AllTravelAgent eventId={eventId} />
    </div>
  );
}
