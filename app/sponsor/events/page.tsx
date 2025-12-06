// app/(dashboard)/events/page.tsx
"use client"

import useSWR from "swr"
import EventsPageClient from "@/components/clients/EventsPageClient"
import { EventType } from "@/types/event"

export const fetcher = (url: string) =>
  fetch(url, {
    credentials: "include", // <-- CRITICAL
  }).then((res) => res.json());


export default function EventsPage() {
  const { data } = useSWR<{ success: boolean; events: EventType[] }>(
    "https://aig-hospital-event.onrender.com/api/sponsors/my-event",
    fetcher,
    {
      revalidateOnFocus: true,   // refetch on tab focus
      dedupingInterval: 60000,   // cache for 60s
    }
  )

  // Extract events from API response
  const events = data?.success ? data.events : []

  return <EventsPageClient initialEvents={events} />
}
