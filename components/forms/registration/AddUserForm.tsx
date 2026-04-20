"use client"

import { useState, memo } from 'react'
import { UserFormSchema, UserFormValues } from '@/validations/registrationSchema'
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaUniversity,
  FaIdBadge,
  FaUserTie
} from "react-icons/fa"
import { departments } from "@/data/departmentsData";
import { medicalCouncils } from "@/data/councilData";
import InputWithIcon from "@/components/InputWithIcon"

import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/lib/imports'

import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetClose,
  toast,
} from '@/lib/imports'

import { fetchClient } from "@/lib/fetchClient"
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { useWatch } from 'react-hook-form'

/* =========================
   🔁 Reusable Components
========================= */

const TextField = memo(({ control, name, label, icon, placeholder, rightElement, ...props }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }: any) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <InputWithIcon
            {...field}
            icon={icon}
            placeholder={placeholder || 'Enter value'}
            {...props}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
))
TextField.displayName = "TextField"

const SelectField = memo(({ control, name, label, options }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }: any) => (
      <FormItem className="col-span-1 md:col-span-2">
        <FormLabel>{label}</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger className="w-full p-3">
              <SelectValue placeholder={`Select ${label}`} />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map((opt: any) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
))
SelectField.displayName = "SelectField"

/* =========================
   🚀 Main Component
========================= */

type AddUserFormProps = {
  onSave: (formData: UserFormValues & { _id?: string }) => Promise<void>
}

export default function AddUserForm({ onSave }: AddUserFormProps) {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const form = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: {
      prefix: "",
      name: "",
      affiliation: "",
      designation: "",
      email: "",
      mobile: "",
      mciRegistered: "no",
      mciNumber: "",
      mciState: "",
      department: "",
      gender: "",
      address: "",
      country: "",
      state: "",
      city: "",
      pincode: "",
      password: "",
      confirmPassword: "",
      termAndCondition: false,
    },
  })

  const mciRegistered = useWatch({
    control: form.control,
    name: "mciRegistered",
  })

  async function onSubmit(data: UserFormValues) {
    try {
      setLoading(true)

      // ✅ ONLY POST API
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/create-user`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      toast.success("User created successfully!", {
        description: getIndianFormattedDate(),
      })

      // ✅ Send created user to parent
      onSave?.({
        ...data,
        _id: result.user?._id || result.user?.id,
      })

      form.reset()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 overflow-y-auto custom-scroll mb-20">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3"
          >
            <TextField control={form.control} name="prefix" label="Prefix *" icon={<FaIdBadge />} placeholder="Mr / Ms / Dr / Prof" />
            <TextField control={form.control} name="name" label="Attendee Name *" icon={<FaUser />} placeholder="Type attendee name" />
            <TextField control={form.control} name="email" label="Email *" icon={<FaEnvelope />} placeholder="Type valid email address" />

            <TextField control={form.control} name="mobile" label="Mobile *" icon={<FaPhone />} placeholder="Type valid mobile number" maxLength={10}
              onInput={(e: any) => {
                e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 10)
              }}
            />

            <SelectField control={form.control} name="gender" label="Gender *"
              options={[
                { label: "Male", value: "male" },
                { label: "Female", value: "female" },
                { label: "Other", value: "other" },
              ]}
            />

            <TextField control={form.control} name="affiliation" label="Affiliation *" icon={<FaUniversity />} />
            <TextField control={form.control} name="designation" label="Designation *" icon={<FaUserTie />} />

            <SelectField control={form.control} name="department" label="Department *" options={departments} />

            <SelectField
              control={form.control}
              name="mciRegistered"
              label="State Medical Council Registration Number *"
              options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
              ]}
            />

            {mciRegistered === "yes" && (
              <>
                <SelectField control={form.control} name="mciState" label="MCI Registration State *" options={medicalCouncils} />
                <TextField control={form.control} name="mciNumber" label="MCI Registration Number *" />
              </>
            )}

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="col-span-1 md:col-span-2">
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <textarea {...field} className="w-full border rounded p-2" placeholder="Full Address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <TextField control={form.control} name="country" label="Country *" />
            <TextField control={form.control} name="state" label="State *" />
            <TextField control={form.control} name="city" label="City *" />
            <TextField control={form.control} name="pincode" label="Pincode *" maxLength={6} />

            <TextField
              control={form.control}
              name="password"
              label="Password *"
              icon={<FaLock />}
              type={showPassword ? "text" : "password"}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  👁️
                </button>
              }
            />

            <TextField
              control={form.control}
              name="confirmPassword"
              label="Confirm Password *"
              icon={<FaLock />}
              type={showConfirmPassword ? "text" : "password"}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(p => !p)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  👁️
                </button>
              }
            />

            <FormField
              control={form.control}
              name="termAndCondition"
              render={({ field }) => (
                <FormItem className="col-span-1 md:col-span-2 flex items-center gap-2">
                  <FormControl>
                    <input type="checkbox" checked={field.value} onChange={field.onChange} className="w-4 h-4 accent-green-600 cursor-pointer" />
                  </FormControl>
                  <FormLabel>I accept Terms & Conditions</FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline">Close</Button>
        </SheetClose>

        <Button
          type="submit"
          onClick={form.handleSubmit(onSubmit)}
          disabled={loading}
          className="bg-sky-800 hover:bg-sky-900 text-white"
        >
          {loading ? "Creating..." : "Create"}
        </Button>
      </div>
    </div>
  )
}