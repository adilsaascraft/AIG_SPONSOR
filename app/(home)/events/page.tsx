// app/(dashboard)/events/page.tsx
"use client"

import useSWR from "swr"
import EventsPageClient from "@/components/clients/EventsPageClient"
import { EventType } from "@/types/event"
import {fetcher} from "@/lib/fetcher"


export default function EventsPage() {
  const { data } = useSWR<{ success: boolean; events: EventType[] }>(
  `${process.env.NEXT_PUBLIC_API_URL}/api/sponsors/my-event`,
  fetcher,
  {
    revalidateOnFocus: true,
    dedupingInterval: 60000,
  }
);

  // Extract events from API response
  const events = data?.success ? data.events : []

  return <EventsPageClient initialEvents={events} />
}
