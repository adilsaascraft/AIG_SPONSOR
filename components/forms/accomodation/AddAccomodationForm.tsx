'use client'

import React, { useMemo, useState } from 'react'
import useSWR from 'swr'
import { z } from 'zod'

import {
  zodResolver,
  useForm,
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  Check,
  ChevronsUpDown,
  toast,
  SheetClose,
} from '@/lib/imports'

import { Input } from '@/components/ui/input'
import { AddAccommodationSchema } from '@/validations/accomodationSchema'
import { fetcher } from '@/lib/fetcher'
import { DateTimePicker } from '@/components/DateTimePicker'
import { formatShortDate } from '@/lib/formatIndianDate'

/* =========================================================
   TYPES
========================================================= */

type AccommodationInput = z.input<typeof AddAccommodationSchema>
type AccommodationOutput = z.output<typeof AddAccommodationSchema>

type QuotaDate = {
  quotaId: string
  roomCategoryId: string
  roomCategoryName: string
  checkinDateTime: string
  checkoutDateTime: string
  numberOfQuota: number
}

type Hotel = {
  hotelId: string
  hotelName: string
  hotelImage?: string
  checkinTime: string
  checkoutTime: string
  dates: QuotaDate[]
}

type Props = {
  eventId: string
  defaultValues?: any
  onSave: (entry: any) => void
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AccommodationForm({
  eventId,
  defaultValues,
  onSave,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [openReg, setOpenReg] = useState(false)

  /* =======================================================
     FETCH REGISTRATIONS
  ======================================================= */

  const { data: regData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher,
  )

  const registrations = useMemo(() => {
    return regData?.data ?? []
  }, [regData])

  /* =======================================================
     FETCH ACCOMMODATION QUOTAS
  ======================================================= */

  const { data: hotelData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation-quotas`,
    fetcher,
  )

  const hotels: Hotel[] = useMemo(() => {
    if (!hotelData) return []

    if (Array.isArray(hotelData)) {
      return hotelData
    }

    if (Array.isArray(hotelData.data)) {
      return hotelData.data
    }

    return []
  }, [hotelData])

  /* =======================================================
     FORM

     IMPORTANT:
     AddAccommodationSchema appears to use a Zod date
     coercion/preprocess, therefore:

       input  -> unknown
       output -> Date

     We explicitly tell react-hook-form about both types.
  ======================================================= */

  const form = useForm<AccommodationInput, any, AccommodationOutput>({
    resolver: zodResolver(AddAccommodationSchema),

    defaultValues: {
      eventRegistrationId: defaultValues?.eventRegistrationId ?? '',

      otherEventRegistrationId: defaultValues?.otherEventRegistrationId ?? '',

      hotelId: defaultValues?.hotelId ?? '',

      roomCategoryId: defaultValues?.roomCategoryId ?? '',

      checkinDateTime: defaultValues?.checkinDateTime
        ? new Date(defaultValues.checkinDateTime)
        : undefined,

      checkoutDateTime: defaultValues?.checkoutDateTime
        ? new Date(defaultValues.checkoutDateTime)
        : undefined,

      roomType: defaultValues?.roomType ?? 'Single Occupancy',

      guestName: defaultValues?.guestName ?? '',
    },
  })

  /* =======================================================
     WATCH VALUES
  ======================================================= */

  const roomType = form.watch('roomType')
  const hotelId = form.watch('hotelId')
  const roomCategoryId = form.watch('roomCategoryId')

  /* =======================================================
     SELECTED HOTEL
  ======================================================= */

  const selectedHotel = useMemo(() => {
    if (!hotelId) return undefined

    return hotels.find((hotel) => hotel.hotelId === hotelId)
  }, [hotels, hotelId])

  /* =======================================================
     UNIQUE ROOM CATEGORIES
  ======================================================= */

  const roomCategories = useMemo(() => {
    if (!selectedHotel?.dates) return []

    const map = new Map<string, QuotaDate>()

    selectedHotel.dates.forEach((date) => {
      if (!map.has(date.roomCategoryId)) {
        map.set(date.roomCategoryId, date)
      }
    })

    return Array.from(map.values())
  }, [selectedHotel])

  /* =======================================================
     SELECTED ROOM CATEGORY
  ======================================================= */

  const selectedRoomCategory = useMemo(() => {
    if (!selectedHotel?.dates || !roomCategoryId) {
      return undefined
    }

    return selectedHotel.dates.find(
      (date) => date.roomCategoryId === roomCategoryId,
    )
  }, [selectedHotel, roomCategoryId])

  /* =======================================================
     REGISTRATION LABEL
  ======================================================= */

  const getLabel = (id: string) => {
    const registration = registrations.find((item: any) => item._id === id)

    if (!registration) {
      return id
    }

    return `${registration.name} (${registration.regNum})`
  }

  /* =======================================================
     HOTEL CHANGE
  ======================================================= */

  const handleHotelChange = (hotelId: string) => {
    form.setValue('hotelId', hotelId, {
      shouldValidate: true,
      shouldDirty: true,
    })

    form.setValue('roomCategoryId', '', {
      shouldValidate: true,
      shouldDirty: true,
    })

    form.setValue('checkinDateTime', undefined, {
      shouldValidate: true,
      shouldDirty: true,
    })

    form.setValue('checkoutDateTime', undefined, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  /* =======================================================
     ROOM CATEGORY CHANGE
  ======================================================= */

  const handleRoomCategoryChange = (roomCategoryId: string) => {
    form.setValue('roomCategoryId', roomCategoryId, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    })

    if (!selectedHotel?.dates) {
      return
    }

    /*
     * Find quota for selected room category.
     */
    const quota = selectedHotel.dates.find(
      (date) => date.roomCategoryId === roomCategoryId,
    )

    if (!quota) {
      form.setValue('checkinDateTime', undefined, {
        shouldValidate: true,
        shouldDirty: true,
      })

      form.setValue('checkoutDateTime', undefined, {
        shouldValidate: true,
        shouldDirty: true,
      })

      return
    }

    /*
     * API returns ISO strings.
     *
     * Convert them to Date because DateTimePicker
     * expects:
     *
     * Date | undefined
     */
    const checkinDate = new Date(quota.checkinDateTime)

    const checkoutDate = new Date(quota.checkoutDateTime)

    form.setValue('checkinDateTime', checkinDate, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    })

    form.setValue('checkoutDateTime', checkoutDate, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    })
  }

  /* =======================================================
     SUBMIT
  ======================================================= */

  const onSubmit = async (values: AccommodationOutput) => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Unauthorized! Token not found.')
      }

      /*
       * IMPORTANT:
       *
       * values.checkinDateTime
       * values.checkoutDateTime
       *
       * are Date objects after Zod validation.
       *
       * JSON.stringify() converts Date automatically
       * to ISO strings:
       *
       * 2026-11-12T06:30:00.000Z
       */

      const payload: Record<string, any> = {
        eventRegistrationId: values.eventRegistrationId,

        hotelId: values.hotelId,

        roomCategoryId: values.roomCategoryId,

        checkinDateTime: values.checkinDateTime,

        checkoutDateTime: values.checkoutDateTime,

        roomType: values.roomType,
      }

      /* ===================================================
         TWIN SHARING
      =================================================== */

      if (
        values.roomType === 'Twin Sharing' &&
        values.otherEventRegistrationId
      ) {
        payload.otherEventRegistrationId = values.otherEventRegistrationId
      }

      /* ===================================================
         DOUBLE OCCUPANCY
      =================================================== */

      if (values.roomType === 'Double Occupancy' && values.guestName) {
        payload.guestName = values.guestName
      }

      console.log('Accommodation Payload:', payload)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(payload),
        },
      )

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to add accommodation')
      }

      toast.success('Accommodation added successfully!')

      onSave(result.data)

      /* =================================================
         RESET
      ================================================== */

      form.reset({
        eventRegistrationId: '',
        otherEventRegistrationId: '',
        hotelId: '',
        roomCategoryId: '',
        checkinDateTime: undefined,
        checkoutDateTime: undefined,
        roomType: 'Single Occupancy',
        guestName: '',
      })
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="flex flex-col h-screen">
      {/* ===================================================
          FORM CONTENT
      ==================================================== */}

      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="accomodation-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >
            {/* =================================================
                PRIMARY DELEGATE
            ================================================== */}

            <FormField
              control={form.control}
              name="eventRegistrationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Delegate *</FormLabel>

                  <Popover open={openReg} onOpenChange={setOpenReg}>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-between"
                      >
                        {field.value
                          ? getLabel(field.value)
                          : 'Select Primary Delegate'}

                        <ChevronsUpDown className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>

                    <PopoverContent className="p-0 w-[400px]">
                      <Command>
                        <CommandInput placeholder="Search delegate..." />

                        <CommandList>
                          <CommandEmpty>No delegate found</CommandEmpty>

                          <CommandGroup>
                            {registrations.map((registration: any) => {
                              const label = `${
                                registration.prefix
                                  ? registration.prefix + ' '
                                  : ''
                              }${registration.name}`

                              const mobile = registration.mobile || ''

                              return (
                                <CommandItem
                                  key={registration._id}
                                  value={`${label} ${mobile} ${
                                    registration.regNum || ''
                                  }`}
                                  onSelect={() => {
                                    field.onChange(registration._id)

                                    setOpenReg(false)
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <div className="flex flex-col leading-tight">
                                      <span>{label}</span>

                                      {(mobile || registration.regNum) && (
                                        <span className="text-xs text-gray-500">
                                          {[mobile, registration.regNum]
                                            .filter(Boolean)
                                            .join(' - ')}
                                        </span>
                                      )}
                                    </div>

                                    {field.value === registration._id && (
                                      <Check className="h-4 w-4" />
                                    )}
                                  </div>
                                </CommandItem>
                              )
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* =================================================
                ROOM TYPE
            ================================================== */}

            <FormField
              control={form.control}
              name="roomType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Type *</FormLabel>

                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)

                      if (value !== 'Twin Sharing') {
                        form.setValue('otherEventRegistrationId', '')
                      }

                      if (value !== 'Double Occupancy') {
                        form.setValue('guestName', '')
                      }
                    }}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="Single Occupancy">
                        Single Occupancy
                      </SelectItem>

                      <SelectItem value="Double Occupancy">
                        Double Occupancy
                      </SelectItem>

                      <SelectItem value="Twin Sharing">Twin Sharing</SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* =================================================
                SECOND DELEGATE
            ================================================== */}

            {roomType === 'Twin Sharing' && (
              <FormField
                control={form.control}
                name="otherEventRegistrationId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Second Delegate *</FormLabel>

                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full p-3">
                          <SelectValue placeholder="Select second delegate" />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        {registrations
                          .filter(
                            (registration: any) =>
                              registration._id !==
                              form.getValues('eventRegistrationId'),
                          )
                          .map((registration: any) => (
                            <SelectItem
                              key={registration._id}
                              value={registration._id}
                            >
                              {registration.name} ({registration.regNum})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* =================================================
                GUEST NAME
            ================================================== */}

            {roomType === 'Double Occupancy' && (
              <FormField
                control={form.control}
                name="guestName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guest Name *</FormLabel>

                    <FormControl>
                      <Input placeholder="Enter guest name" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* =================================================
                HOTEL
            ================================================== */}

            <FormField
              control={form.control}
              name="hotelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hotel *</FormLabel>

                  <Select value={field.value} onValueChange={handleHotelChange}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select hotel" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {hotels.map((hotel) => (
                        <SelectItem key={hotel.hotelId} value={hotel.hotelId}>
                          {hotel.hotelName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* =================================================
                HOTEL TIMINGS
            ================================================== */}

            {selectedHotel && (
              <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-md border">
                <div>
                  <p className="text-xs text-gray-500">Standard Check-in</p>

                  <p className="text-sky-800 font-medium">
                    {selectedHotel.checkinTime}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Standard Check-out</p>

                  <p className="text-sky-800 font-medium">
                    {selectedHotel.checkoutTime}
                  </p>
                </div>
              </div>
            )}

            {/* =================================================
                ROOM CATEGORY
            ================================================== */}

            <FormField
              control={form.control}
              name="roomCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Category *</FormLabel>

                  <Select
                    value={field.value}
                    onValueChange={handleRoomCategoryChange}
                    disabled={!selectedHotel}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue
                          placeholder={
                            selectedHotel
                              ? 'Select room category'
                              : 'Select hotel first'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {roomCategories.map((category) => (
                        <SelectItem
                          key={`${category.roomCategoryId}-${category.quotaId}`}
                          value={category.roomCategoryId}
                        >
                          {category.roomCategoryName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* =================================================
                SELECTED ROOM CATEGORY INFO
            ================================================== */}

            {selectedRoomCategory && (
              <div className="rounded-md border bg-sky-50 p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Room Category</span>

                  <span className="text-sm font-medium text-sky-800">
                    {selectedRoomCategory.roomCategoryName}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">
                    Total quota for this room category
                  </span>

                  <span className="text-sm font-medium text-sky-800">
                    {selectedRoomCategory.numberOfQuota}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Check-in</span>

                  <span className="text-sm font-medium">
                    {formatShortDate(selectedRoomCategory.checkinDateTime)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Check-out</span>

                  <span className="text-sm font-medium">
                    {formatShortDate(selectedRoomCategory.checkoutDateTime)}
                  </span>
                </div>
              </div>
            )}

            {/* =================================================
                CHECK-IN DATE/TIME
            ================================================== */}

            <FormField
              control={form.control}
              name="checkinDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-in Date & Time *</FormLabel>

                  <FormControl>
                    <DateTimePicker
                      disabled={!selectedRoomCategory}
                      /*
                       * AddAccommodationSchema has an
                       * input type of unknown for this
                       * field, but DateTimePicker requires
                       * Date | undefined.
                       *
                       * After selecting a date, the actual
                       * value is a Date.
                       */
                      value={
                        field.value instanceof Date ? field.value : undefined
                      }
                      onChange={(date) => {
                        field.onChange(date)
                      }}
                      mode="datetime"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* =================================================
                CHECK-OUT DATE/TIME
            ================================================== */}

            <FormField
              control={form.control}
              name="checkoutDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check-out Date & Time *</FormLabel>

                  <FormControl>
                    <DateTimePicker
                      disabled={!selectedRoomCategory}
                      value={
                        field.value instanceof Date ? field.value : undefined
                      }
                      onChange={(date) => {
                        field.onChange(date)
                      }}
                      mode="datetime"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="accomodation-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading ? 'Creating...' : 'Create'}
        </Button>
      </div>
    </div>
  )
}
