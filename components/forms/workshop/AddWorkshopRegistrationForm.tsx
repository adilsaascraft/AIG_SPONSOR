'use client'

import { useState } from 'react'

import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'

import WorkshopCard from '@/components/WorkshopCard'

import {
  workshopRegistrationSchema,
  WorkshopRegistrationFormValues,
} from '@/validations/workshopRegistrationSchema'

interface Workshop {
  _id: string

  workshopId: {
    _id: string
    workshopName: string
    workshopCategory: string
  }

  sponsorId: {
    _id: string
    sponsorName: string
  }

  quota: number

  startDateTime: string
  endDateTime: string
}

interface Props {
  eventId: string

  user: {
    _id: string
    name: string
    email: string
    mobile: string
    prefix?: string
    designation?: string
    affiliation?: string
  }

  workshops: Workshop[]

  onSuccess?: () => void
}

export default function WorkshopRegistrationForm({
  eventId,
  user,
  workshops,
  onSuccess,
}: Props) {
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<WorkshopRegistrationFormValues>({
    resolver: zodResolver(workshopRegistrationSchema),

    defaultValues: {
      userId: user._id,
      workshopIds: [],
    },
  })

  const onSubmit = async (values: WorkshopRegistrationFormValues) => {
    if (submitting) return

    try {
      setSubmitting(true)

      const token = localStorage.getItem('token')

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsor-workshop-register`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },

          body: JSON.stringify(values),
        },
      )

      const result = await response.json()

      if (!response.ok || !result?.success) {
        toast.error(result?.message || 'Workshop registration failed')

        return
      }

      toast.success(result?.message || 'Workshop registration successful')

      form.reset({
        userId: user._id,
        workshopIds: [],
      })

      onSuccess?.()
    } catch (error) {
      console.error(error)

      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      {/* User Details */}
      <div className="mb-6 rounded-xl border border-sky-100 bg-sky-50 p-4">
        <h3 className="mb-3 text-lg font-semibold text-sky-900">
          Registered Attendee
        </h3>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Name</p>

            <p className="font-medium">
              {user.prefix ? `${user.prefix} ${user.name}` : user.name}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Mobile</p>

            <p className="font-medium">{user.mobile}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Email</p>

            <p className="font-medium break-all">{user.email}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Designation</p>

            <p className="font-medium">{user.designation || 'N/A'}</p>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs text-slate-500">Affiliation</p>

            <p className="font-medium">{user.affiliation || 'N/A'}</p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Controller
            control={form.control}
            name="workshopIds"
            render={({ field }) => (
              <>
                {workshops.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-8 text-center text-slate-500">
                    No workshop quota available.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {workshops.map((workshop) => {
                      const workshopId = workshop.workshopId._id

                      const selected = field.value.includes(workshopId)

                      return (
                        <WorkshopCard
                          key={workshop._id}
                          workshop={workshop}
                          selected={selected}
                          onSelect={(id) => {
                            if (selected) {
                              field.onChange(
                                field.value.filter((x) => x !== id),
                              )
                            } else {
                              field.onChange([...field.value, id])
                            }
                          }}
                        />
                      )
                    })}
                  </div>
                )}
              </>
            )}
          />

          {form.formState.errors.workshopIds && (
            <p className="text-sm font-medium text-red-500">
              {form.formState.errors.workshopIds.message}
            </p>
          )}

          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={submitting || workshops.length === 0}
              className="bg-sky-700 hover:bg-sky-800"
            >
              {submitting ? 'Registering...' : 'Register for Workshop'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
