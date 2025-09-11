// models/Sponsor.ts
import mongoose, { Schema, Document, Model } from "mongoose";

/**
 * ==============================
 * Sponsor Data Subdocument Schema
 * ==============================
 * This represents sponsorship details for a particular Event.
 * A single Sponsor document (identified by email/password)
 * can have multiple sponsorship entries across different Events.
 */
export interface ISponsorData {
  // Reference to Event
  eventId: mongoose.Types.ObjectId;

  // Company name of the sponsor
  companyName: string;

  // Reference to SponsorCategory collection
  sponsorCategory: mongoose.Types.ObjectId;

  // Sponsorship amount
  amount: number;

  // Uploaded company logo or sponsor image (Cloudinary URL, etc.)
  imageUpload: string;

  // (Optional) Sponsor website
  website?: string;

  // (Optional) Contact person full name
  fullName?: string;

  // (Optional) Contact mobile number
  mobile?: string;

  // (Optional) Description of sponsorship (e.g., "Gold Sponsor")
  description?: string;
}

/**
 * ==============================
 * Sponsor Main Schema
 * ==============================
 * - One document per sponsor (unique email + password)
 * - "data" holds one or more sponsorships (across multiple events)
 */
export interface ISponsor extends Document {
  data: ISponsorData[];
  email: string;    // login email (unique)
  password: string; // generated password (8–14 chars)
}

// -----------------------------
// Subdocument Schema (SponsorData)
// -----------------------------
const SponsorDataSchema: Schema = new Schema<ISponsorData>(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
    },
    companyName: {
      type: String,
      required: [true, "Company Name is required"],
      trim: true,
    },
    sponsorCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SponsorCategory",
      required: [true, "Sponsor Category is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
    },
    imageUpload: {
      type: String,
      required: [true, "Sponsor image/logo is required"],
    },
    website: {
      type: String,
      trim: true,
    },
    fullName: {
      type: String,
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { _id: false } // Prevent auto _id for each subdocument
);

// -----------------------------
// Main Sponsor Schema
// -----------------------------
const SponsorSchema: Schema = new Schema<ISponsor>(
  {
    // Array of sponsorship details linked to this sponsor
    data: {
      type: [SponsorDataSchema],
      required: true,
    },

    // Unique sponsor login email
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Login password (auto-generated on creation)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      maxlength: [14, "Password cannot exceed 14 characters"],
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// -----------------------------
// Model Export
// -----------------------------
const Sponsor: Model<ISponsor> =
  mongoose.models.Sponsor || mongoose.model<ISponsor>("Sponsor", SponsorSchema);

export default Sponsor;
