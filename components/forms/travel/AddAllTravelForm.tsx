"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SheetClose,
  toast,
  pickupPointType,
} from "@/lib/imports";

import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/lib/imports";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Check,
  ChevronsUpDown,
} from "@/lib/imports";

import { AllTravelSchema, AllTravelValues } from "@/validations/travelSchema";
import InputWithIcon from "@/components/InputWithIcon";
import { CustomDatePicker, CustomTimePicker } from "@/lib/imports";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { FaMap } from "react-icons/fa";
import { fetcher } from "@/lib/fetcher";
import { DateTimePicker } from "@/components/DateTimePicker";

type Props = {
  eventId: string;
  defaultValues?: any;
  onSave: (entry: any) => void;
};

export default function TravelForm({ eventId, defaultValues, onSave }: Props) {
  const [loading, setLoading] = useState(false);
  // popovers open state (we have two separate popovers)
  const [openReg, setOpenReg] = useState(false);
  const [openAgent, setOpenAgent] = useState(false);

  // Fetch registrations (dropdown 1)
  const {
    data: regData,
    isLoading: regLoading,
  } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registrations`,
    fetcher
  );

  // Fetch travel agents (dropdown 2)
  const {
    data: agentData,
    isLoading: agentLoading,
  } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/travel-agents`,
    fetcher
  );

  const registrations: any[] = useMemo(() => regData?.data ?? [], [regData]);
  const agents: any[] = useMemo(() => agentData?.data ?? [], [agentData]);

  // Map defaults for RHF (ensure we supply only ids for dropdowns)
  const mappedDefaults = useMemo(() => {
    const base: AllTravelValues = {
      eventId,
      eventRegistrationId: "",
      travelAgentId: "",

      // Arrival
      arrivalPickupPoint: "",
      arrivalPickupPointType: "",
      arrivalPickupDateTime: defaultValues?.arrivalPickupDateTime
        ? new Date(defaultValues.arrivalPickupDateTime)
        : undefined,
      arrivalDropOffPoint: "",

      // Departure
      departurePickupPoint: "",
      departurePickupPointType: "",
      departurePickupDateTime: defaultValues?.departurePickupDateTime
        ? new Date(defaultValues.departurePickupDateTime)
        : undefined,
      departureDropOffPoint: "",

      _id: defaultValues?._id ?? undefined,
    };

    if (!defaultValues) return base;

    return {
      ...base,

      eventRegistrationId:
        defaultValues.eventRegistrationId?._id ??
        defaultValues.eventRegistrationId ??
        "",

      travelAgentId:
        defaultValues.travelAgentId?._id ??
        defaultValues.travelAgentId ??
        "",

      // Arrival
      arrivalPickupPoint: defaultValues.arrivalPickupPoint ?? "",
      arrivalPickupPointType: defaultValues.arrivalPickupPointType ?? "",
      arrivalPickupDate: defaultValues.arrivalPickupDate ?? "",
      arrivalPickupTime: defaultValues.arrivalPickupTime ?? "",
      arrivalDropOffPoint: defaultValues.arrivalDropOffPoint ?? "",

      // Departure
      departurePickupPoint: defaultValues.departurePickupPoint ?? "",
      departurePickupPointType: defaultValues.departurePickupPointType ?? "",
      departurePickupDate: defaultValues.departurePickupDate ?? "",
      departurePickupTime: defaultValues.departurePickupTime ?? "",
      departureDropOffPoint: defaultValues.departureDropOffPoint ?? "",
    };
  }, [defaultValues, eventId]);

  const form = useForm<any>({
    resolver: zodResolver(AllTravelSchema as any),
    defaultValues: mappedDefaults,
  });

  // When defaultValues change (edit mode), reset form
  useEffect(() => {
    if (defaultValues) form.reset(mappedDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues, mappedDefaults]);

  // if registrations/agents load after reset, ensure select value is applied
  useEffect(() => {
    if (!regLoading && defaultValues?.eventRegistrationId) {
      const id =
        defaultValues.eventRegistrationId._id ??
        defaultValues.eventRegistrationId ??
        "";
      form.setValue("eventRegistrationId", id);
    }
  }, [regLoading, defaultValues, form]);

  useEffect(() => {
    if (!agentLoading && defaultValues?.travelAgentId) {
      const id = defaultValues.travelAgentId._id ?? defaultValues.travelAgentId ?? "";
      form.setValue("travelAgentId", id);
    }
  }, [agentLoading, defaultValues, form]);

  // Helpers to display labels for selected ids
  const registrationLabel = (id?: string) => {
    if (!id) return "";
    const reg = registrations.find((r) => r._id === id);
    if (!reg) return id;
    return `${reg.prefix ? reg.prefix + " " : ""}${reg.name}`;
  };

  const agentLabel = (id?: string) => {
    if (!id) return "";
    const a = agents.find((x) => x._id === id);
    if (!a) return id;
    return `${a.agentName}${a.company ? ` (${a.company})` : ""}`;
  };

  // Submit
  async function onSubmit(data: any) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      // Build payload matching Travel model
      const payload = {
        eventId,
        eventRegistrationId: data.eventRegistrationId,
        travelAgentId: data.travelAgentId,

        arrivalPickupPoint: data.arrivalPickupPoint,
        arrivalPickupPointType: data.arrivalPickupPointType,
        arrivalPickupDateTime: data.arrivalPickupDateTime?.toISOString(),
        arrivalDropOffPoint: data.arrivalDropOffPoint,

        departurePickupPoint: data.departurePickupPoint,
        departurePickupPointType: data.departurePickupPointType,
        departurePickupDateTime: data.departurePickupDateTime?.toISOString(),
        departureDropOffPoint: data.departureDropOffPoint,
      };

      let res;
      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/travel/${defaultValues._id}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
      } else {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/travel`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save data");

      toast.success(defaultValues?._id ? "Travel updated successfully!" : "Travel created successfully!", {
        description: getIndianFormattedDate(),
      });

      onSave(result.data);
      form.reset();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form id="travel-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
            <FormField
              control={form.control}
              name="eventRegistrationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delegate *</FormLabel>

                  <Popover open={openReg} onOpenChange={setOpenReg}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`w-full justify-between ${!field.value ? "text-muted-foreground" : ""}`}
                        >
                          {field.value ? registrationLabel(field.value) : "Select delegate"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      side="bottom"
                      className="
            w-[var(--radix-popover-trigger-width)] 
            p-0 
            max-h-[50vh] 
            sm:max-h-[40vh] 
            md:max-h-[35vh] 
            overflow-y-auto
          "
                    >
                      <Command>
                        <CommandInput placeholder="Search delegate..." />

                        <CommandList className="max-h-full">
                          <CommandEmpty>No delegate found.</CommandEmpty>

                          <CommandGroup>
                            {registrations.map((r) => {
                              const label = `${r.prefix ? r.prefix + " " : ""}${r.name}`;
                              const mobile = r.mobile || "";

                              return (
                                <CommandItem
                                  key={r._id}
                                  value={`${label} ${mobile} ${r.regNum || ""}`}
                                  onSelect={() => {
                                    form.setValue("eventRegistrationId", r._id);
                                    setOpenReg(false);
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">

                                    {/* LEFT SIDE */}
                                    <div className="flex flex-col leading-tight">
                                      <span>{label}</span>

                                      {(mobile || r.regNum) && (
                                        <span className="text-xs text-gray-500">
                                          {[mobile, r.regNum].filter(Boolean).join(" - ")}
                                        </span>
                                      )}
                                    </div>

                                    {/* SELECTED ICON */}
                                    {field.value === r._id && (
                                      <Check className="opacity-100" />
                                    )}

                                  </div>
                                </CommandItem>
                              );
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


            <h3 className="text-lg font-semibold mt-4">Arrival Details</h3>

            <FormField
              control={form.control}
              name="arrivalPickupPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Pickup Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Arrival Pickup Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="arrivalPickupPointType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Pickup Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pickupPointType.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
              <FormField
                control={form.control}
                name="arrivalPickupDateTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Arrival Date & Time *</FormLabel>
                    <FormControl>
                      <DateTimePicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <FormField
              control={form.control}
              name="arrivalDropOffPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Drop Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Arrival Drop Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <h3 className="text-lg font-semibold mt-6">Departure Details</h3>

            <FormField
              control={form.control}
              name="departurePickupPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Pickup Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Departure Pickup Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="departurePickupPointType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Pickup Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pickupPointType.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
              <FormField
                control={form.control}
                name="departurePickupDateTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departure Date & Time *</FormLabel>
                    <FormControl>
                      <DateTimePicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <FormField
              control={form.control}
              name="departureDropOffPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Drop Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Departure Drop Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            <FormField
              control={form.control}
              name="travelAgentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Travel Agent *</FormLabel>

                  <Popover open={openAgent} onOpenChange={setOpenAgent}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`w-full justify-between ${!field.value ? "text-muted-foreground" : ""}`}
                        >
                          {field.value ? agentLabel(field.value) : "Select travel agent"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      side="bottom"
                      className="
            w-[var(--radix-popover-trigger-width)] 
            p-0 
            max-h-[50vh] 
            sm:max-h-[40vh] 
            md:max-h-[35vh] 
            overflow-y-auto
          "
                    >
                      <Command>
                        <CommandInput placeholder="Search travel agent..." />

                        <CommandList>
                          <CommandEmpty>No agent found.</CommandEmpty>

                          <CommandGroup>
                            {agents.map((a) => {
                              const label = `${a.agentName}${a.company ? ` (${a.company})` : ""}`;

                              return (
                                <CommandItem
                                  key={a._id}
                                  value={label}
                                  onSelect={() => {
                                    form.setValue("travelAgentId", a._id);
                                    setOpenAgent(false);
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <div>{label}</div>
                                    {field.value === a._id && <Check className="opacity-100" />}
                                  </div>
                                </CommandItem>
                              );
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

        <Button type="submit" form="travel-form" disabled={loading} className="bg-sky-800 text-white hover:bg-sky-900">
          {loading ? (defaultValues?._id ? "Updating..." : "Creating...") : defaultValues?._id ? "Update" : "Create"}
        </Button>
      </div>
    </div>
  );
}
