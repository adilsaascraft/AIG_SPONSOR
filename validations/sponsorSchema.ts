import { z } from 'zod';

// Sponsor Category Schema and Types
export const SponsorCategorySchema = z.object({
  _id: z.string().optional(), // for Edit mode

  categoryName: z
    .string()
    .min(1, ' sponsor category name cannot be empty.')
    .max(50, ' sponsor category name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type SponsorCategoryValues = z.infer<typeof SponsorCategorySchema>;



// Sponsor Hall Schema and Types
export const SponsorHallSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  hallName: z
    .string()
    .min(1, ' hall name cannot be empty.')
    .max(50, ' hall name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type SponsorHallValues = z.infer<typeof SponsorHallSchema>;






// Sponsor Booth Schema and Types
export const SponsorBoothSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  booth: z
    .string()
    .min(1, "booth name cannot be empty.")
    .max(50, "booth name cannot exceed 50 characters."),

  status: z
    .string()
    .min(1, "Status is required.")
    .max(30, "Status cannot exceed 30 characters."),

  hall: z
    .string()
    .min(1, "hall name is required.")
    .max(30, "hall name cannot exceed 30 characters."),

  stallType: z
    .string()
    .min(1, "stall type is required.")
    .max(30, "stall type cannot exceed 30 characters."),

  boothImageUpload: z
    .instanceof(File)
    .refine(
      (file) => file.type === "application/pdf",
      "Please upload a PDF file only."
    )
    .optional(),
})

export type SponsorBoothValues = z.infer<typeof SponsorBoothSchema>







//Add sposnor form schema and type

// ✅ Updated Schema
export const AddSponsorSchema = z.object({
  _id: z.string().optional(), // For edit mode

  sponsorName: z
    .string()
    .min(1, 'Sponsor name cannot be empty.')
    .max(50, 'Sponsor name cannot exceed 50 characters.'),

  // ✅ Updated sponsorImage rule:
  // Accept either a URL (string) or a blob/file path (string starting with 'blob:')
  sponsorImage: z
    .union([
      z.string().url('Please provide a valid image URL.'),
      z.string().regex(/^blob:.+/, { message: 'Invalid image reference.' }),
      z.string().min(1, 'Sponsor image is required.'),
    ])
    .optional(),

  contactPersonName: z
    .string()
    .min(1, 'Contact person name cannot be empty.')
    .max(30, 'Contact person name cannot exceed 30 characters.'),

  email: z
    .string()
    .email('Please enter a valid email address.')
    .max(50, 'Email cannot exceed 50 characters.'),

  additionalEmail: z.string().optional(),
    

  mobile: z
    .string()
    .min(10, 'Mobile number must be 10 digits.')
    .max(10, 'Mobile number must be 10 digits.')
    .regex(/^\d{10}$/, 'Mobile number must contain only digits.'),

  gstNumber: z
    .string()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      "Enter a valid GSTIN (15 uppercase alphanumeric characters)"
    )
    .max(15, "GST number cannot exceed 15 characters.")
    .min(15, "GST number must be exactly 15 characters."),

  companyAddress: z
    .string()
    .min(1, 'Company address cannot be empty.')
    .max(100, 'Company address cannot exceed 100 characters.'),

  sponsorBooth: z
    .string()
    .min(1, 'Booth name cannot be empty.')
    .max(50, 'Booth name cannot exceed 50 characters.'),

  sponsorCategory: z
    .string()
    .min(1, 'Sponsor category cannot be empty.')
    .max(30, 'Sponsor category cannot exceed 30 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
})

export type AddSponsorValues = z.infer<typeof AddSponsorSchema>












