"use client";

import React, { useMemo, useState } from "react";
import useSWR from "swr";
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
} from "@/lib/imports";

import { Input } from "@/components/ui/input";
import { AddAccommodationSchema } from "@/validations/accomodationSchema";
import { fetcher } from "@/lib/fetcher";
import { DateTimePicker } from "@/components/DateTimePicker";
import { formatShortDate } from "@/lib/formatIndianDate";

type Props = {
  eventId: string;
  defaultValues?: any;
  onSave: (entry: any) => void;
};

export default function AccommodationForm({
  eventId,
  onSave,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [openReg, setOpenReg] = useState(false);
  const [openReg2, setOpenReg2] = useState(false);

  // -------------------------
  // Fetch Registrations
  // -------------------------
  const { data: regData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher
  );

  const registrations = useMemo(
    () => regData?.data ?? [],
    [regData]
  );

  // -------------------------
  // Fetch Hotels
  // -------------------------
  const { data: hotelData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation-quotas`,
    fetcher
  );

  const hotels = useMemo(() => {
    if (!hotelData) return [];
    if (Array.isArray(hotelData)) return hotelData;
    if (Array.isArray(hotelData.data)) return hotelData.data;
    return [];
  }, [hotelData]);

  // -------------------------
  // Form
  // -------------------------
  const form = useForm({
    resolver: zodResolver(AddAccommodationSchema),
    defaultValues: {
      eventRegistrationId: "",
      otherEventRegistrationId: "",
      hotelId: "",
      checkinDateTime: undefined,
      checkoutDateTime: undefined,
      roomType: "Single Occupancy",
      guestName: "",
    },
  });

  const roomType = form.watch("roomType");

  const selectedHotel = hotels.find(
    (h: any) => h.hotelId === form.watch("hotelId")
  );

  // -------------------------
  // Submit
  // -------------------------
  const onSubmit = async (values: any) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const payload = {
        ...values,
        checkinDateTime: values.checkinDateTime,
        checkoutDateTime: values.checkoutDateTime,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/accomodation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success("Accommodation added!");
      onSave(result.data);
      form.reset();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getLabel = (id: string) => {
    const r = registrations.find((x: any) => x._id === id);
    return r ? `${r.name} (${r.regNum})` : id;
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="accomodation-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >
            {/* Registration */}
            <FormField
              control={form.control}
              name="eventRegistrationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Delegate *</FormLabel>

                  <Popover open={openReg} onOpenChange={setOpenReg}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between"
                      >
                        {field.value ? getLabel(field.value) : 'Select'}
                        <ChevronsUpDown />
                      </Button>
                    </PopoverTrigger>

                    <PopoverContent className="p-0">
                      <Command>
                        <CommandInput placeholder="Search..." />
                        <CommandList>
                          <CommandEmpty>No data</CommandEmpty>
                          <CommandGroup>
                            {registrations.map((r: any) => {
                              const label = `${r.prefix ? r.prefix + ' ' : ''}${r.name}`
                              const mobile = r.mobile || ''

                              return (
                                <CommandItem
                                  key={r._id}
                                  value={`${label} ${mobile} ${r.regNum || ''}`}
                                  onSelect={() => {
                                    field.onChange(r._id)
                                    setOpenReg(false)
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    {/* LEFT SIDE */}
                                    <div className="flex flex-col leading-tight">
                                      <span>{label}</span>

                                      {(mobile || r.regNum) && (
                                        <span className="text-xs text-gray-500">
                                          {[mobile, r.regNum]
                                            .filter(Boolean)
                                            .join(' - ')}
                                        </span>
                                      )}
                                    </div>

                                    {/* SELECTED ICON */}
                                    {field.value === r._id && (
                                      <Check className="h-4 w-4 opacity-100" />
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

            {/* Twin Sharing */}
            {roomType === 'Twin Sharing' && (
              <FormField
                control={form.control}
                name="otherEventRegistrationId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Second Delegate *</FormLabel>
                    <Select onValueChange={field.onChange}>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select second delegate" />
                      </SelectTrigger>
                      <SelectContent>
                        {registrations
                          .filter(
                            (r: { _id: string }) =>
                              r._id !== form.getValues('eventRegistrationId'),
                          )
                          .map((r: any) => (
                            <SelectItem key={r._id} value={r._id}>
                              {r.name} ({r.regNum})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            )}

            {/* Room Type */}
            <FormField
              control={form.control}
              name="roomType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Category *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue />
                    </SelectTrigger>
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
                </FormItem>
              )}
            />

            {/* Guest Name */}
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

            {/* Hotel */}
            <FormField
              control={form.control}
              name="hotelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hotel *</FormLabel>
                  <Select onValueChange={field.onChange}>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select hotel" />
                    </SelectTrigger>
                    <SelectContent>
                      {hotels.map((h: any) => (
                        <SelectItem key={h.hotelId} value={h.hotelId}>
                          {h.hotelName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            {/* Hotel Timings */}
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

            <FormItem>
              <FormLabel>Available Check-in Date *</FormLabel>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {selectedHotel?.dates?.map((d: any) => (
                  <div
                    key={d.quotaId}
                    className="border rounded-lg p-3 text-center bg-gray-50"
                  >
                    <div className="font-medium text-sm">
                      {formatShortDate(d.checkinDateTime)}
                    </div>
                  </div>
                ))}
              </div>
            </FormItem>

            {/* Checkin */}
            <FormField
              control={form.control}
              name="checkinDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Checkin Date & Time *</FormLabel>
                  <FormControl>
                    <DateTimePicker
                      disabled={false}
                      value={field.value as Date | undefined}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Checkout */}
            <FormField
              control={form.control}
              name="checkoutDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Checkout Date & Time *</FormLabel>
                  <FormControl>
                    <DateTimePicker
                      disabled={false}
                      value={field.value as Date | undefined}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* Footer */}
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