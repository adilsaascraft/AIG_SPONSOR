import { z } from 'zod';



// Static Event Registration Schema

export const EventRegistrationFormSchema = z.object({
  _id: z.string().optional(),

  // 🔹 Core User Mapping
  userId: z.string().min(1, "User is required"),
  prefix: z.string().min(1, "Prefix is required"),
  name: z.string().min(1, "Full name is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Invalid email"),
  mobile: z.string().min(8, "Phone number is required"),

  // 🔹 Professional Info
  affiliation: z.string().min(1, "Affiliation is required"),
  designation: z.string().min(1, "Designation is required"),
  department: z.string().optional(),

  // 🔹 Address Info
  address: z.string().min(1, "Primary address is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  pincode: z
    .string()
    .min(4, "Postal code must be at least 4 digits")
    .max(10, "Postal code must be at most 10 digits")
    .regex(/^\d+$/, "Postal code must contain only numbers"),

  // 🔹 Medical Info (NEW from API)
  mciRegistered: z.enum(["yes", "no"]).optional(),
  mciNumber: z.string().optional(),
  mciState: z.string().optional(),

  // 🔹 Event Specific
  mealPreference: z.string().min(1, "Meal preference is required"),

  // 🔹 Dynamic Fields
  dynamic: z.record(z.string(), z.any()),

});

export type EventRegistrationFormValues =
  z.infer<typeof EventRegistrationFormSchema>;


// Create User Schema
export const UserFormSchema = z
  .object({
    _id: z.string().optional(), // For Edit mode

    prefix: z
      .string()
      .trim()
      .min(1, "Prefix is required.")
      .max(10, "Prefix cannot exceed 10 characters."),

    name: z
      .string()
      .trim()
      .min(1, "Name cannot be empty.")
      .max(50, "Name cannot exceed 50 characters."),

    affiliation: z
      .string()
      .trim()
      .min(1, "Affiliation is required.")
      .max(100, "Affiliation cannot exceed 100 characters."),

    designation: z
      .string()
      .trim()
      .min(1, "Designation is required."),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(50, "Email cannot exceed 50 characters."),

    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"),

    // ✅ MCI Fields
    mciRegistered: z.enum(["yes", "no"]),
    mciNumber: z.string().trim().optional(),
    mciState: z.string().trim().optional(),

    // ✅ Additional Profile Fields
    department: z
      .string()
      .trim()
      .min(1, "Department is required"),

    gender: z
      .string()
      .trim()
      .min(1, "Gender is required"),

    address: z
      .string()
      .trim()
      .min(1, "Address is required"),

    country: z
      .string()
      .trim()
      .min(1, "Country is required.")
      .max(50, "Country cannot exceed 50 characters."),

    state: z
      .string()
      .trim()
      .min(1, "State is required"),

    city: z
      .string()
      .trim()
      .min(1, "City is required"),

    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode"),

    // ✅ Password Fields
    password: z.string().optional(),
    confirmPassword: z.string().optional(),

    // ✅ Terms
    termAndCondition: z.boolean().optional(),
  })

  // ✅ All conditional logic here
  .superRefine((data, ctx) => {
    const isCreateMode = !data._id;

    // 🔐 Password validation (create OR if updating password)
    if (isCreateMode || data.password) {
      if (!data.password) {
        ctx.addIssue({
          path: ["password"],
          message: "Password is required",
          code: z.ZodIssueCode.custom,
        });
      } else {
        if (data.password.length < 6) {
          ctx.addIssue({
            path: ["password"],
            message: "Password must be at least 6 characters",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[A-Z]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one uppercase letter",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[a-z]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one lowercase letter",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[0-9]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one number",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[@$!%*?&#]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one special character",
            code: z.ZodIssueCode.custom,
          });
        }
      }

      // 🔁 Confirm password match
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          path: ["confirmPassword"],
          message: "Passwords do not match",
          code: z.ZodIssueCode.custom,
        });
      }
    }

    // 📜 Terms (only required on create)
    if (isCreateMode && !data.termAndCondition) {
      ctx.addIssue({
        path: ["termAndCondition"],
        message: "You must accept Terms & Conditions",
        code: z.ZodIssueCode.custom,
      });
    }

    // 🏥 MCI conditional validation
    if (data.mciRegistered === "yes") {
      if (!data.mciNumber) {
        ctx.addIssue({
          path: ["mciNumber"],
          message: "MCI registration number is required",
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.mciState) {
        ctx.addIssue({
          path: ["mciState"],
          message: "MCI registration state is required",
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export type UserFormValues = z.infer<typeof UserFormSchema>;

