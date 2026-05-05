import { z } from "zod";

export const AddAccommodationSchema = z
  .object({
    _id: z.string().optional(),

    eventRegistrationId: z
      .string()
      .min(1, "Registration is required"),

    otherEventRegistrationId: z.string().optional(),

    hotelId: z
      .string()
      .min(1, "Hotel is required"),

    checkinDateTime: z.coerce.date({
      message: "Check-in date is required",
    }),

    checkoutDateTime: z.coerce.date({
      message: "Check-out date is required",
    }),

    roomType: z.enum([
      "Single Occupancy",
      "Double Occupancy",
      "Twin Sharing",
    ]),

    guestName: z.string().optional(),
  })

  // ------------------------
  // Date Validation
  // ------------------------
  .refine(
    (data) => data.checkoutDateTime > data.checkinDateTime,
    {
      message: "Checkout must be after check-in",
      path: ["checkoutDateTime"],
    }
  )

  // ------------------------
  // Conditional Validation
  // ------------------------
  .superRefine((data, ctx) => {
    // Double Occupancy → guestName required
    if (data.roomType === "Double Occupancy") {
      if (!data.guestName || data.guestName.trim() === "") {
        ctx.addIssue({
          path: ["guestName"],
          code: z.ZodIssueCode.custom,
          message: "Guest name is required for Double Occupancy",
        });
      }
    }

    // Twin Sharing → otherEventRegistrationId required
    if (data.roomType === "Twin Sharing") {
      if (
        !data.otherEventRegistrationId ||
        data.otherEventRegistrationId.trim() === ""
      ) {
        ctx.addIssue({
          path: ["otherEventRegistrationId"],
          code: z.ZodIssueCode.custom,
          message:
            "Second registration is required for Twin Sharing",
        });
      }
    }
  });

// ------------------------
// Type Export
// ------------------------
export type AddAccommodationValues = z.infer<
  typeof AddAccommodationSchema
>;