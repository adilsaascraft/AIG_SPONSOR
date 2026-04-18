import { z } from "zod";
//All Travel Form

// Common validators
const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
const timeRegex = /^(0[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i;

export const AllTravelSchema = z.object({
  _id: z.string().optional(),

  eventId: z.string().min(1, "Event ID is required."),

  eventRegistrationId: z
    .string()
    .min(1, "Event Registration ID is required."),

  travelAgentId: z
    .string()
    .min(1, "Travel Agent ID is required."),

  // ========================
  // ARRIVAL
  // ========================
  arrivalPickupPoint: z
    .string()
    .min(1, "Arrival pickup point is required."),

  arrivalPickupPointType: z
    .string()
    .min(1, "Arrival pickup point type is required."),

  arrivalPickupDate: z
    .string()
    .min(1, "Arrival pickup date is required.")
    .regex(dateRegex, "Date must be in DD/MM/YYYY format."),

  arrivalPickupTime: z
    .string()
    .min(1, "Arrival pickup time is required.")
    .regex(timeRegex, "Time must be in hh:mm AM/PM format."),

  arrivalDropOffPoint: z
    .string()
    .min(1, "Arrival drop off point is required."),

  // ========================
  // DEPARTURE
  // ========================
  departurePickupPoint: z
    .string()
    .min(1, "Departure pickup point is required."),

  departurePickupPointType: z
    .string()
    .min(1, "Departure pickup point type is required."),

  departurePickupDate: z
    .string()
    .min(1, "Departure pickup date is required.")
    .regex(dateRegex, "Date must be in DD/MM/YYYY format."),

  departurePickupTime: z
    .string()
    .min(1, "Departure pickup time is required.")
    .regex(timeRegex, "Time must be in hh:mm AM/PM format."),

  departureDropOffPoint: z
    .string()
    .min(1, "Departure drop off point is required."),
});

export type AllTravelValues = z.infer<typeof AllTravelSchema>;
