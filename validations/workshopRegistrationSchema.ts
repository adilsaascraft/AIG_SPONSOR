import { z } from 'zod'

export const workshopRegistrationSchema = z.object({
  userId: z.string().min(1, 'User is required'),

  workshopIds: z
    .array(z.string().min(1))
    .min(1, 'Please select at least one workshop'),
})

export type WorkshopRegistrationFormValues = z.infer<
  typeof workshopRegistrationSchema
>
