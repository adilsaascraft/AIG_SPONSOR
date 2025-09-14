// app/api/myEvents/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Sponsor from "@/models/Sponsor";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    //  Get logged-in sponsor session
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
   

    //  Fetch sponsor’s assigned events using aggregation (no Event model needed)
    const assignedEvents = await Sponsor.aggregate([
      {
        $match: { email: session.user.email }, // Match sponsor by email
      },
      {
        $unwind: "$data", // Each sponsor entry (per event)
      },
      {
        $lookup: {
          from: "events", // Get full event details
          localField: "data.eventId",
          foreignField: "_id",
          as: "event",
        },
      },
      { $unwind: "$event" },
      {
        $lookup: {
          from: "organizers",
          localField: "event.organizer",
          foreignField: "_id",
          as: "event.organizer",
        },
      },
      { $unwind: { path: "$event.organizer", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "event.department",
          foreignField: "_id",
          as: "event.department",
        },
      },
      { $unwind: { path: "$event.department", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "venues",
          localField: "event.venueName",
          foreignField: "_id",
          as: "event.venueName",
        },
      },
      { $unwind: { path: "$event.venueName", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          sponsorCompany: "$data.companyName",
          sponsorCategory: "$data.sponsorCategory",
          amount: "$data.amount",
          imageUpload: "$data.imageUpload",
          website: "$data.website",
          fullName: "$data.fullName",
          mobile: "$data.mobile",
          description: "$data.description",
          event: 1, // full event details
        },
      },
    ]);

    if (!assignedEvents || assignedEvents.length === 0) {
      return NextResponse.json({ error: "No events found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, events: assignedEvents }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching sponsor events:", error);
    return NextResponse.json(
      { error: "Failed to fetch sponsor events" },
      { status: 500 }
    );
  }
}
