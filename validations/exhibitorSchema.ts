import { z } from 'zod';

export const OrganizerFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  organizerName: z
    .string()
    .min(1, ' name cannot be empty.')
    .max(50, ' name cannot exceed 50 characters.'),

  contactPersonName: z
    .string()
    .min(1, 'Contact person name cannot be empty.')
    .max(30, 'Contact person name cannot exceed 30 characters.'),

  contactPersonEmail: z
    .string()
    .email('Please enter a valid email address.')
    .max(30, 'Email cannot exceed 30 characters.'),

  contactPersonMobile: z
    .string()
    .min(10, 'Mobile number must be 10 digits.')
    .max(10, 'Mobile number must be 10 digits.')
    .regex(/^\d{10}$/, 'Mobile number must contain only digits.'),

    gstNumber: z
    .string().optional(),
    companyAddress: z
    .string()
    .min(1, ' address cannot be empty.')
    .max(50, ' address cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
    additionalEmail: z
    .string().optional(),
    hall: z
    .string()
    .min(1, ' cannot be empty.')
    .max(50, 'cannot exceed 50 characters.'),
    category: z
    .string()
    .min(1, ' cannot be empty.')
    .max(50, 'cannot exceed 50 characters.'),
    logo: z.any().optional(), // base64 or File; adjust to your backend
});

export type OrganizerFormValues = z.infer<typeof OrganizerFormSchema>;
