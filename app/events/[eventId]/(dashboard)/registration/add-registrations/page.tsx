'use client'

import { useEffect, useState } from 'react'
import { useParams } from "next/navigation";
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from "sonner";
import {EventRegistrationFormSchema, EventRegistrationFormValues} from "@/validations/registrationSchema"
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form, FormControl, FormField,
  FormItem, FormLabel, FormMessage,
} from '@/components/ui/form'
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'





export default function AddRegistrationPage() {
  const { eventId } = useParams();

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [validated, setValidated] = useState(false)

  
  

// -------------------------
//  STEP 1 — REAL EMAIL VALIDATION API WITH TOASTS
// -----------------------

const emailSchema = z.string().trim().email("Please enter a valid email address");

// -------------------------
//  STEP 1 — REAL EMAIL VALIDATION API WITH STRONG EMAIL VALIDATION
// -------------------------
const handleValidate = async () => {
  setError("");

  // -----------------------------------------
  // 1️⃣ STRONG CLIENT-SIDE EMAIL VALIDATION
  // -----------------------------------------
  const parsed = emailSchema.safeParse(email);

  if (!parsed.success) {
    const msg = parsed.error.issues[0].message;
    toast.error(msg);
    setError(msg);
    return;
  }

  const token = localStorage.getItem("token");

  // -----------------------------------------
  // 2️⃣ Show loading toast
  // -----------------------------------------
  const loadingToast = toast.loading("Checking email...");

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/check-email`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ email }),
      }
    );

    const result = await res.json();
    toast.dismiss(loadingToast);

    console.log("Email validation response:", result);

    // -----------------------------------------
    // 3️⃣ EMAIL ALREADY REGISTERED
    // -----------------------------------------
    if (result.success === true) {
      toast.error("Email is already registered for this event.");
      setError("Email is already registered for this event.");
      setValidated(false);
      return;
    }

    // -----------------------------------------
    // 4️⃣ EMAIL NOT REGISTERED → OPEN FORM
    // -----------------------------------------
    if (result.success === false) {
      toast.success("Email is valid. Proceed with registration.");
      setError("");
      setValidated(true);
      return;
    }

  } catch (err) {
    console.log("Email check API error:", err);
    toast.dismiss(loadingToast);
    toast.error("Something went wrong. Please try again.");
    setError("Something went wrong. Please try again.");
  }
};


// ------------------------------------
// Fetch Meal Preferences API
// ------------------------------------
const [mealList, setMealList] = useState<any[]>([]);
const [mealLoading, setMealLoading] = useState(true);

const loadMealPreferences = async () => {
  try {
    setMealLoading(true);
    const token = localStorage.getItem("token");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/meal-preferences/active`,
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      }
    );

    const data = await res.json();
    console.log("Meal Preferences:", data);

    if (res.ok && data.success) {
      setMealList(
        data.data.filter((item: any) => item.status === "Active")
      );
    } else {
      toast.error("Failed to load meal preferences.");
    }
  } catch (error) {
    toast.error("Unable to load meal preferences.");
  } finally {
    setMealLoading(false);
  }
};

useEffect(() => {
  if (validated) loadMealPreferences();
}, [validated]);




  const handleBack = () => {
    setValidated(false);
    setEmail('');
    setError('');
  };

  // -------------------------
  // Registration Form
  // -------------------------
  const form = useForm<EventRegistrationFormValues>({
    resolver: zodResolver(EventRegistrationFormSchema),
    defaultValues: {
      prefix: '',
      name: '',
      gender: '',
      email: email,
      mobile: '',
      affiliation: '',
      designation: '',
      medicalCouncilRegistration: '',
      medicalCouncilState: '',
      mealPreference: '',
      address: '',
      country: '',
      state: '',
      city: '',
      pincode: '',
    },
  });

  useEffect(() => {
  if (validated && email) {
    form.setValue("email", email);
  }
}, [validated, email]);

// On submit function 

  const onSubmit = async (values: EventRegistrationFormValues) => {
  const token = localStorage.getItem("token");

  const loadingToast = toast.loading("Submitting registration...");

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(values),
      }
    );

    const result = await res.json();
    console.log("Registration API response:", result);

    toast.dismiss(loadingToast);

    if (!res.ok || !result.success) {
      toast.error(result.message || "Registration failed.");
      return;
    }

    toast.success("Registration successful!");

    // Optional: Reset form
    form.reset();
    setValidated(false);
    setEmail("");

  } catch (error) {
    toast.dismiss(loadingToast);
    toast.error("Server error. Please try again.");
  }
};

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Add Registration</h1>

      {/* STEP 1: Email Validation */}
      {!validated && (
        <Card className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4">
          <p className="text-center text-sm md:text-base">
            Before proceeding, please enter the email id to avoid duplicate registrations.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full justify-center">
            <Input
              type="email"
              placeholder="Enter Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="max-w-xs bg-white"
            />
            <Button onClick={handleValidate} className="bg-sky-800 hover:bg-sky-900">
              Validate
            </Button>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </Card>
      )}

      {/* ------------------ STEP 2 ------------------ */}
      {validated && (
        <div className="max-w-6xl mx-auto">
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

                

                {/* Email (prefilled + readonly) */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email ID *</FormLabel>
                      <FormControl>
                        <Input type="email" readOnly className="bg-gray-100" {...field} />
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
      <FormItem className='w-full'>
        <FormLabel>Gender *</FormLabel>
        <Select onValueChange={field.onChange} value={field.value}>
          <FormControl>
            <SelectTrigger className='w-full p-3'>
              <SelectValue placeholder="Select Gender" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />

  {/* Meal Preference */}
  <FormField
    control={form.control}
    name="mealPreference"
    render={({ field }) => (
      <FormItem className='w-full'>
        <FormLabel>Meal Preferences *</FormLabel>
        <Select onValueChange={field.onChange} value={field.value}>
          <FormControl>
            <SelectTrigger className='w-full p-3'>
              <SelectValue placeholder="Select Meal Preference" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {mealLoading && (
            <SelectItem disabled value="loading">Loading...</SelectItem>
          )}

          {!mealLoading && mealList.length === 0 && (
            <SelectItem disabled value="no-items">No meal options available</SelectItem>
          )}

          {mealList.map((meal) => (
            <SelectItem key={meal._id} value={meal.mealName}>
              {meal.mealName}
            </SelectItem>
          ))}

          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
  <div>
    <p className='italic'>Note: Registration number will be auto emailed to attendee email id</p>
  </div>

              </div>

              {/* Buttons */}
              <div className="flex justify-center items-center pt-6 gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="border-sky-800 text-sky-800 hover:bg-sky-50"
                >
                  ← Back
                </Button>

                <Button type="submit" className="px-6 bg-sky-800 hover:bg-sky-900 text-white">
                  Confirm Registration
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  )
}
