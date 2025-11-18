// components/forms/AddEventRegistrationForm.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EventRegistrationFormSchema,
  EventRegistrationFormValues,
} from "@/validations/registrationSchema";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  eventId: string;
  mode?: "create" | "edit";
  defaultValues?: Partial<EventRegistrationFormValues> & { _id?: string };
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function AddEventRegistrationForm({
  eventId,
  mode = "create",
  defaultValues,
  onSuccess,
  onCancel,
}: Props) {
  // initialize form (keep defaultValues shallowly; we will patch in useEffect)
  const form = useForm<EventRegistrationFormValues>({
    resolver: zodResolver(EventRegistrationFormSchema),
    defaultValues: {
      prefix: "",
      name: "",
      gender: "",
      email: "",
      mobile: "",
      affiliation: "",
      designation: "",
      medicalCouncilRegistration: "",
      medicalCouncilState: "",
      mealPreference: "",
      address: "",
      country: "",
      state: "",
      city: "",
      pincode: "",
      ...(defaultValues || {}),
    },
  });

  const [mealList, setMealList] = useState<
    { _id: string; mealName: string; status?: string }[]
  >([]);
  const [mealLoading, setMealLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // load meal preferences from confirmed endpoint A
  const loadMealPreferences = async () => {
    try {
      setMealLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/meal-preferences/active`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      const json = await res.json();
      if (res.ok && json?.success && Array.isArray(json.data)) {
        // filter active (if present)
        const list = json.data.filter((m: any) => m.status === "Active" || !m.status);
        setMealList(list);
      } else {
        // if API returns success:false or shape different, set empty and show toast (non-fatal)
        setMealList([]);
      }
    } catch (err) {
      console.error("Meal preferences load error:", err);
      setMealList([]);
    } finally {
      setMealLoading(false);
    }
  };

  useEffect(() => {
    loadMealPreferences();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  // when defaultValues (edit mode) arrives, patch the form
  useEffect(() => {
    if (defaultValues) {
      // patch only keys present in defaultValues so we don't clear anything else
      Object.keys(defaultValues).forEach((k) => {
        // @ts-ignore
        form.setValue(k as any, (defaultValues as any)[k]);
      });
    }
    // ensure email is set from default or remains
    if (!defaultValues?.email && form.getValues("email") === "") {
      // do nothing
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  // ensure when mode is create but props change (like parent sets an email), reflect it
  useEffect(() => {
    if (mode === "create" && defaultValues?.email) {
      form.setValue("email", defaultValues.email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, defaultValues?.email]);

  const onSubmit = async (values: EventRegistrationFormValues) => {
    setSubmitting(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
      const url =
        mode === "edit" && defaultValues?._id
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/registration/${defaultValues._id}`
          : `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/register`;

      const method = mode === "edit" ? "PUT" : "POST";

      // if mealPreference sentinel used, convert to empty string (optional)
      const payload = { ...values };

      // send
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        toast.error(result.message || "Registration failed.");
        return;
      }

      toast.success(mode === "edit" ? "Registration updated!" : "Registration successful!");

      // reset form only when creating (user might want to stay on page after create)
      if (mode === "create") {
        form.reset();
      }

      onSuccess?.();
    } catch (err: any) {
      console.error("Submit error:", err);
      toast.error("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold mb-4">
        {mode === "edit" ? "Edit Registration" : "Add Registration"}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Prefix */}
            <FormField
              control={form.control}
              name="prefix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prefix *</FormLabel>
                  <FormControl>
                    <Input placeholder="Dr, Mr, Ms..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Full Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name * (As to appear on badge & certificate)</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email ID *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      {...field}
                      readOnly={mode === "edit"}
                      className={mode === "edit" ? "bg-gray-100" : ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone */}
            <FormField
              control={form.control}
              name="mobile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile No. *</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Enter phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Affiliation */}
            <FormField
              control={form.control}
              name="affiliation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Affiliation *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter affiliation" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Designation */}
            <FormField
              control={form.control}
              name="designation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Designation *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter designation" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Medical Council Reg */}
            <FormField
              control={form.control}
              name="medicalCouncilRegistration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medical Council Registration *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter registration no." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Medical Council State */}
            <FormField
              control={form.control}
              name="medicalCouncilState"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medical Council State *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter state" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Primary Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Primary Address *</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Country */}
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter country" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* State */}
            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter state" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* City */}
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter city" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Postal Code */}
            <FormField
              control={form.control}
              name="pincode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Postal Code *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter postal code" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Gender */}
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Gender *</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Meal Preference */}
            <FormField
              control={form.control}
              name="mealPreference"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Meal Preferences *</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Meal Preference" />
                      </SelectTrigger>

                      <SelectContent>
                        {/* placeholder option (non-empty to avoid Select runtime error) */}
                        <SelectItem value="__empty__" disabled>
                          Select Meal Preference
                        </SelectItem>

                        {/* if there are no meal options, show a disabled item */}
                        {mealList.length === 0 && !mealLoading && (
                          <SelectItem value="__none__" disabled>
                            No meal options available
                          </SelectItem>
                        )}

                        {mealList.map((meal) => (
                          <SelectItem key={meal._id} value={meal.mealName}>
                            {meal.mealName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-center items-center pt-6 gap-4">

            <Button
              disabled={submitting}
              type="submit"
              className="px-6 bg-sky-800 hover:bg-sky-900 text-white"
            >
              {submitting
                ? mode === "edit"
                  ? "Updating Registration..."
                  : "Confirming Registration..."
                : mode === "edit"
                ? "Update Registration"
                : "Confirm Registration"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
