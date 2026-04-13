import { z } from "zod";
//All Travel Form

export const AllTravelSchema = z.object({
  _id: z.string().optional(), // For edit mode

  eventId: z.string().min(1, "Event ID is required."),

  eventRegistrationId: z
    .string()
    .min(1, "Event Registration ID is required."),

  travelAgentId: z
    .string()
    .min(1, "Travel Agent ID is required."),

  pickupPoint: z
    .string()
    .min(1, "Pickup point is required."),

  pickupPointType: z
    .string()
    .min(1, "Pickup point type is required."),

  date: z
    .string()
    .min(1, "Date is required.")
    // Optional: Validate DD/MM/YYYY format
    .regex(
      /^\d{2}\/\d{2}\/\d{4}$/,
      "Date must be in DD/MM/YYYY format."
    ),

  time: z
    .string()
    .min(1, "Time is required.")
    // Optional: Validate 12-hour format with AM/PM
    .regex(
      /^(0[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i,
      "Time must be in hh:mm AM/PM format."
    ),

  dropPoint: z
    .string()
    .min(1, "Drop off point is required."),
});

export type AllTravelValues = z.infer<typeof AllTravelSchema>;
