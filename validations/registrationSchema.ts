import { z } from 'zod';

export const registrationSchema = z.object({
  _id: z.string(),
  registraionNumber: z.string().regex(/^REG-\d{3}$/, {
    message: "Registration number must be in the format REG-XXX",
  }),
  fullName: z.string().min(1, { message: "Full name is required" }),
  category: z.string().min(1, "category required"), // Add more categories as needed
  mobileNo: z.string().regex(/^\d{10}$/, {
    message: "Mobile number must be 10 digits",
  }),
  email: z.string().email({ message: "Invalid email address" }),
  state: z.string().min(1, { message: "State is required" }),
  city: z.string().min(1, { message: "City is required" }),
  date: z.string().min(1, "date required"),
});

export type registrationSchemaValues = z.infer<typeof registrationSchema>;
