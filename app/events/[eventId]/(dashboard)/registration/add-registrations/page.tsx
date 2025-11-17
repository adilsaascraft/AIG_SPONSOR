'use client'

import { useState } from 'react'
import { useParams } from "next/navigation";
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from "sonner";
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

const emailSchema = z.string().trim().email("Please enter a valid email address");

// -------------------------
const formSchema = z.object({
  prefix: z.string().min(1, 'Prefix is required'),
  fullname: z.string().min(1, 'Full name is required'),
  gender: z.string().min(1, 'Gender is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(8, 'Phone number is required'),
  affiliation: z.string().min(1, 'Affiliation is required'),
  designation: z.string().min(1, 'Designation is required'),
  medicalCouncilReg: z.string().min(1, 'Medical council registration is required'),
  medicalCouncilState: z.string().min(1, 'Medical council state is required'),
  mealPreferences: z.string().min(1, 'Meal preference is required'),
  primaryAddress: z.string().min(1, 'Primary address is required'),
  country: z.string().min(1, 'Country is required'),
  state: z.string().min(1, 'State is required'),
  city: z.string().min(1, 'City is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
})

type FormValues = z.infer<typeof formSchema>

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



  const handleBack = () => {
    setValidated(false);
    setEmail('');
    setError('');
  };

  // -------------------------
  // Registration Form
  // -------------------------
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prefix: '',
      fullname: '',
      gender: '',
      email: email,
      phone: '',
      affiliation: '',
      designation: '',
      medicalCouncilReg: '',
      medicalCouncilState: '',
      mealPreferences: '',
      primaryAddress: '',
      country: '',
      state: '',
      city: '',
      postalCode: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    console.log("Submitting actual form:", values);
    alert("Registration successful!");
  };

  if (validated && form.getValues('email') !== email) {
    form.setValue('email', email);
  }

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
                  name="fullname"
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
                  name="phone"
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
                  name="medicalCouncilReg"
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
                  name="primaryAddress"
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
                  name="postalCode"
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
    name="mealPreferences"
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
            <SelectItem value="Veg">Veg</SelectItem>
            <SelectItem value="Non-Veg">Non-Veg</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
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
