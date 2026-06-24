'use client'

import { CalendarDays, Users } from 'lucide-react'

interface Workshop {
  _id: string
  workshopId: {
    _id: string
    workshopName: string
    workshopCategory: string
  }
  quota: number
  startDateTime: string
  endDateTime: string
}

interface Props {
  workshop: Workshop
  selected?: boolean
  onSelect?: (id: string) => void
}

export default function WorkshopCard({
  workshop,
  selected = false,
  onSelect,
}: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(workshop.workshopId._id)}
      className={`
        w-full overflow-hidden rounded-2xl border text-left transition-all
        ${
          selected
            ? 'border-sky-500 bg-sky-50 shadow-lg shadow-sky-100'
            : 'border-sky-100 bg-white hover:border-sky-300 hover:shadow-md'
        }
      `}
    >
      {/* Header */}
      <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold text-slate-900">
              {workshop.workshopId.workshopName}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {workshop.workshopId.workshopCategory}
            </p>
          </div>

          <div
            className={`
              rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap
              ${selected ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-700'}
            `}
          >
            {selected ? 'Selected' : 'Select'}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 shrink-0 text-sky-600" />

          <span>
            Starts{' '}
            {new Date(workshop.startDateTime).toLocaleDateString('en-IN')}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 shrink-0 text-sky-600" />

          <span>
            Ends {new Date(workshop.endDateTime).toLocaleDateString('en-IN')}
          </span>
        </div>

        <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-sky-600" />

            <span className="text-sm text-slate-500">Available Quota</span>
          </div>

          <p className="mt-2 text-2xl font-bold text-sky-700">
            {workshop.quota}
          </p>
        </div>
      </div>
    </button>
  )
}
