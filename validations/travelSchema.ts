import { z } from "zod";
// All Travel Schema 

export const AllTravelSchema = z
  .object({
    _id: z.string().optional(),

    eventId: z.string().min(1, "Event ID is required."),
    eventRegistrationId: z.string().min(1, "Registration is required."),
    travelAgentId: z.string().min(1, "Travel agent is required."),

    // ========================
    // ARRIVAL
    // ========================
    arrivalPickupPoint: z.string().min(1, "Pickup point is required."),
    arrivalPickupPointType: z.string().min(1, "Pickup type is required."),

    arrivalPickupDateTime: z.date().optional(),

    arrivalDropOffPoint: z.string().min(1, "Drop point is required."),

    // ========================
    // DEPARTURE
    // ========================
    departurePickupPoint: z.string().min(1, "Pickup point is required."),
    departurePickupPointType: z.string().min(1, "Pickup type is required."),

    departurePickupDateTime: z.date().optional(),

    departureDropOffPoint: z.string().min(1, "Drop point is required."),
  })

  // ✅ Required validation (after optional)
  .refine((data) => data.arrivalPickupDateTime, {
    message: "Arrival date & time is required",
    path: ["arrivalPickupDateTime"],
  })

  .refine((data) => data.departurePickupDateTime, {
    message: "Departure date & time is required",
    path: ["departurePickupDateTime"],
  })

  // ✅ Logical validation
  .refine(
    (data) =>
      data.arrivalPickupDateTime &&
      data.departurePickupDateTime &&
      data.departurePickupDateTime > data.arrivalPickupDateTime,
    {
      message: "Departure must be after arrival",
      path: ["departurePickupDateTime"],
    }
  );

export type AllTravelValues = z.infer<typeof AllTravelSchema>;

