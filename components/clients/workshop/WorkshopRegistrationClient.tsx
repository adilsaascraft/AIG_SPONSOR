'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'

import { DataTable } from '@/components/DataTable'
import EntitySkeleton from '@/components/EntitySkeleton'
import WorkshopRegistrationForm from '@/components/forms/workshop/AddWorkshopRegistrationForm'

import { fetcher } from '@/lib/fetcher'

import { ColumnDef } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

import { toast } from 'sonner'

export default function WorkshopRegistrationClient({
  eventId,
}: {
  eventId: string
}) {
  const [sponsorId, setSponsorId] = useState('')

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    setSponsorId(user?.id || '')
  }, [])

  // viewMode: 'table' | 'email' | 'form'
  const [viewMode, setViewMode] = useState<'table' | 'email' | 'form'>('table')
  const [prefillEmail, setPrefillEmail] = useState<string | null>(null)
  const [validatingEmail, setValidatingEmail] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any | null>(null)

  const [workshops, setWorkshops] = useState<any[]>([])

  const [loadingWorkshops, setLoadingWorkshops] = useState(false)

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsor-workshop-registrations`,
    fetcher,
  )

  const registrations = useMemo(() => data?.data ?? [], [data])
  

  const fetchWorkshops = async () => {
    try {
      setLoadingWorkshops(true)

      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Authentication token not found')
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/workshop-quotas`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to load workshops')
      }

      const sponsorWorkshops = (result.data || []).filter(
        (item: any) => item.sponsorId?._id === sponsorId && item.quota > 0,
      )

      console.log('Sponsor ID:', sponsorId)
      console.log('Filtered Workshops:', sponsorWorkshops)

      setWorkshops(sponsorWorkshops)
    } catch (error: any) {
      toast.error(error.message || 'Failed to load workshops')
    } finally {
      setLoadingWorkshops(false)
    }
  }

  // ---------------- Handlers ----------------

  const handleAdd = () => {
    setSelectedUser(null)
    setViewMode('email')
  }

  const handleFormSuccess = async (message?: string) => {
    if (message) {
      toast.success(message)
    }

    setSelectedUser(null)

    setViewMode('table')

    await mutate()
  }

  // ---------------- EMAIL VALIDATION (FINAL FIX) ----------------

  const validateEmailAndOpenForm = async (email: string) => {
    try {
      setValidatingEmail(true)

      const token = localStorage.getItem('token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/check-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
          body: JSON.stringify({ email }),
        },
      )

      const result = await res.json()

      if (!result.isUserFound) {
        toast.error('User not found')
        return
      }

      if (!result.isRegisteredForEvent) {
        toast.error('User found but not registered for this event')
        return
      }

      await fetchWorkshops()

      setSelectedUser(result.data)

      toast.success('User verified successfully')

      setViewMode('form')
    } catch (error) {
      toast.error('Something went wrong while validating email')
    } finally {
      setValidatingEmail(false)
    }
  }

  // ------------- Table Columns ----------------
  const columns: ColumnDef<any>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
    },

    {
      id: 'attendee',
      header: sortableHeader('Attendee'),
      cell: ({ row }) => {
        const user = row.original.userId

        return (
          <div className="flex flex-col leading-tight">
            <span className="font-semibold">
              {user?.prefix
                ? `${user.prefix} ${user.name}`
                : user?.name || 'N/A'}
            </span>

            <span className="text-xs text-gray-500">
              {user?.email || 'N/A'}
            </span>
          </div>
        )
      },
    },

    {
      id: 'contact',
      header: sortableHeader('Contact'),
      cell: ({ row }) => {
        const user = row.original.userId

        return (
          <div className="flex flex-col leading-tight">
            <span className="font-medium">{user?.mobile || 'N/A'}</span>

            <span className="text-xs text-gray-500 capitalize">
              {user?.gender || 'N/A'}
            </span>
          </div>
        )
      },
    },

    {
      id: 'workshops',
      header: sortableHeader('Workshop'),
      cell: ({ row }) => {
        const workshops = row.original.workshops || []

        return (
          <div className="flex flex-col gap-1">
            {workshops.map((item: any) => (
              <span key={item._id} className="font-medium">
                {item.workshopIds?.workshopName}
              </span>
            ))}
          </div>
        )
      },
    },

    {
      id: 'category',
      header: sortableHeader('Workshop Category'),
      cell: ({ row }) => {
        const workshops = row.original.workshops || []

        return (
          <div className="flex flex-col gap-1">
            {workshops.map((item: any) => (
              <span key={item._id} className="text-sm">
                {item.workshopIds?.workshopCategory}
              </span>
            ))}
          </div>
        )
      },
    },

    {
      id: 'hall',
      header: sortableHeader('Hall'),
      cell: ({ row }) => {
        const workshops = row.original.workshops || []

        return (
          <div className="flex flex-col gap-1">
            {workshops.map((item: any) => (
              <span key={item._id} className="text-sm">
                {item.workshopIds?.hallName}
              </span>
            ))}
          </div>
        )
      },
    },

    {
      accessorKey: 'registrationType',
      header: sortableHeader('Registration Type'),
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.registrationType || 'N/A'}
        </span>
      ),
    },

    {
      accessorKey: 'paymentStatus',
      header: sortableHeader('Payment Status'),
      cell: ({ row }) => (
        <span
          className={`font-medium ${
            row.original.paymentStatus === 'Completed'
              ? 'text-green-600'
              : 'text-orange-600'
          }`}
        >
          {row.original.paymentStatus}
        </span>
      ),
    },

    {
      accessorKey: 'totalAmount',
      header: sortableHeader('Amount'),
      cell: ({ row }) => (
        <span className="font-medium">₹{row.original.totalAmount ?? 0}</span>
      ),
    },

    {
      id: 'createdAt',
      header: sortableHeader('Registered On'),
      cell: ({ row }) => (
        <span>
          {new Date(row.original.createdAt).toLocaleDateString('en-IN')}
        </span>
      ),
    },
  ]

  // Loading & error
  if (isLoading) return <EntitySkeleton title="Conference Registration Data" />
  // if (error) return <div className="p-4 text-red-600">Failed to load registration data.</div>;

  // ------------- Render different views ----------------
  return (
    <div className="bg-background text-foreground">
      {/* HEADER + ACTIONS (TABLE ONLY) */}
      {viewMode === 'table' && (
        <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center">
          <h1 className="text-2xl font-bold mb-3 md:mb-0">
            Workshop Registrations
          </h1>

          <div className="flex flex-col justify-between flex-row gap-2">
            <Button
              onClick={handleAdd}
              className="bg-sky-800 text-white hover:bg-sky-900"
            >
              + Add Workshop Registration
            </Button>
          </div>
        </div>
      )}

      {/* --------- VIEW: EMAIL VALIDATION (full page) --------- */}
      {viewMode === 'email' && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">
              Add Registration — Verify Email
            </h2>
            <p className="text-center text-sm md:text-base">
              Enter the attendee email to check duplicates and prefill data if
              available.
            </p>

            <EmailValidationCard
              validating={validatingEmail}
              onValidate={(email) => validateEmailAndOpenForm(email)}
            />
            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode('table')}>
                Back to table
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --------- VIEW: FORM (full page) --------- */}
      {viewMode === 'form' && (
        <div className="p-4 w-full">
          {/* Header Row */}
          <div className="flex mb-4 items-center w-full">
            {/* Left: Back button */}
            <div className="flex-1">
              <Button
                variant="ghost"
                onClick={() => {
                  setViewMode('table')
                  setPrefillEmail(null)
                }}
              >
                Back
              </Button>
            </div>

            {/* Center: Title */}
            <div className="flex-1 text-center">
              <h2 className="text-xl font-semibold">Workshop Registration</h2>
            </div>

            {/* Right: Empty flex item to keep title centered */}
            <div className="flex-1"></div>
          </div>

          <WorkshopRegistrationForm
            eventId={eventId}
            user={selectedUser}
            workshops={workshops}
            onSuccess={handleFormSuccess}
          />
        </div>
      )}

      {/* --------- VIEW: TABLE (default) --------- */}
      {viewMode === 'table' && (
        <div>
          <DataTable data={registrations} columns={columns} />
        </div>
      )}
    </div>
  )
}

// ---------------- Helper components / functions ----------------

function EmailValidationCard({
  validating,
  onValidate,
}: {
  validating?: boolean
  onValidate: (email: string) => void
}) {
  const [email, setEmail] = useState('')
  const validateAndProceed = () => {
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.')
      return
    }
    onValidate(email.trim())
  }

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <Input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter attendee email"
        className="max-w-md bg-white"
      />
      <div className="flex gap-2">
        <Button
          onClick={validateAndProceed}
          disabled={validating}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {validating ? 'Validating...' : 'Validate'}
        </Button>
      </div>
    </div>
  )
}

// Helper for sortable headers
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted()
    return (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === 'asc')}
      >
        {label}
        {sorted === 'asc' && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === 'desc' && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    )
  }
  HeaderComponent.displayName = `SortableHeader(${label})`
  return HeaderComponent
}
