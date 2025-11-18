import { id } from 'date-fns/locale';
import { z } from 'zod';


// Event Registration Schema
export const EventRegistrationFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode
  prefix: z.string().min(1, 'Prefix is required'),
  name: z.string().min(1, 'Full name is required'),
  gender: z.string().min(1, 'Gender is required'),
  email: z.string().email('Invalid email'),
  mobile: z.string().min(8, 'Phone number is required'),
  affiliation: z.string().min(1, 'Affiliation is required'),
  designation: z.string().min(1, 'Designation is required'),
  medicalCouncilRegistration: z.string().min(1, 'Medical council registration is required'),
  medicalCouncilState: z.string().min(1, 'Medical council state is required'),
  mealPreference: z.string().min(1, 'Meal preference is required'),
  address: z.string().min(1, 'Primary address is required'),
  country: z.string().min(1, 'Country is required'),
  state: z.string().min(1, 'State is required'),
  city: z.string().min(1, 'City is required'),
  pincode: z.string().min(1, 'Postal code is required'),
})

export type EventRegistrationFormValues = z.infer<typeof EventRegistrationFormSchema>
