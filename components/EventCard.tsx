'use client'
import { EventType } from "@/types/event"
import Image from 'next/image'
import { JSX, useState } from 'react'
import { fetchWithAuth } from "@/lib/fetchWithAuth"
import {
  Calendar,
  MapPin,
  Map as MapIcon,
  Clock3,
  History,
  FileText,
  XCircle,
  Users,
  Building2,
  Tag,
  Layers,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import clsx from 'clsx'

type EventCardProps = {
  event: EventType
}

export default function EventCard({ event}: EventCardProps) {

  const statusMap: Record<string, { color: string; icon: JSX.Element }> = {
    Published: {
      color: 'bg-yellow-100 text-yellow-700',
      icon: <XCircle className="h-5 w-5 mr-1" />,
    },
    Running: {
      color: 'bg-green-100 text-green-700',
      icon: <Clock3 className="h-5 w-5 mr-1" />,
    },
    
    Past: {
      color: 'bg-blue-100 text-blue-700',
      icon: <History className="h-5 w-5 mr-1" />,
    },
  }

  const currentStatus = statusMap[event.dynamicStatus] || {
    color: 'bg-gray-100 text-gray-700',
    icon: <FileText className="h-5 w-5 mr-1" />,
  }

  

  return (
     <Card className="flex flex-col md:flex-row items-start md:items-center p-4 gap-4 relative shadow-sm">
      {/* Event Image */}
      <div className="w-[150px] h-[200px] relative">
        <Image
          src={event.eventImage}
          alt={event.eventName}
          fill
          sizes="(max-width: 150px) 100vw, 200px"
          className="object-cover rounded-md"
        />
      </div>

      {/* Content */}
      <CardContent className="flex-1 w-full p-0 space-y-2 text-sm text-foreground">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-sky-800 dark:text-foreground">{event.eventName}</h2>
          <span className={clsx("inline-flex items-center text-xs font-semibold px-2 py-1 rounded", currentStatus.color)}>
            {currentStatus.icon}
            {event.dynamicStatus}
          </span>
        </div>

        {/* Venue */}
        <div className="flex items-center gap-2">
          <MapIcon size={16} />
          <span>{event.venueName?.venueName}</span>
        </div>

        {/* Type + Category */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Tag size={16} />
            <span>{event.eventType}</span>
          </div>
          <div className="flex items-center gap-1">
            <Layers size={16} />
            <span>{event.eventCategory}</span>
          </div>
        </div>

        {/* Date/Time */}
        <div className="flex items-center gap-2">
          <Calendar size={16} />
          <span>
            {event.startDate} {event.startTime} - {event.endDate} {event.endTime}
          </span>
        </div>

        {/* Organizer + Department */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Users size={16} />
            <span>{event.organizer?.organizerName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Building2 size={16} />
            <span>{event.department?.departmentName}</span>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span>
            {[event.city, event.state, event.country].filter(Boolean).join(", ")}
          </span>
        </div>
      </CardContent>

      {/* Dropdown Menu */}
      <div className="absolute top-4 right-4">
        <Button
  className="bg-sky-800 hover:bg-sky-900 text-white px-4 py-2 rounded-lg"
  onClick={() => window.location.href = '/home/dashboard'}
>
  Manage
</Button>

      </div>
    </Card>
  )
}
