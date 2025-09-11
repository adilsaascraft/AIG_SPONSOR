// app/api/myEvents/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Sponsor from "@/models/Sponsor";

export async function GET(req: NextRequest) {
  try {
    // Connect to MongoDB
    await connectDB();

    // Get the current sponsor session
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Use aggregation to fetch sponsor's assigned events with all related details
    const assignedEvents = await Sponsor.aggregate([
      { $match: { email: session.user.email } }, // match the sponsor by email
      { $unwind: "$data" },                       // unwind sponsor's data array
      {
        $lookup: {
          from: "events",                         // join with events collection
          localField: "data.eventId",
          foreignField: "_id",
          as: "eventDetails",
        },
      },
      { $unwind: "$eventDetails" },
      {
        $lookup: {
          from: "organizers",
          localField: "eventDetails.organizer",
          foreignField: "_id",
          as: "eventDetails.organizer",
        },
      },
      { $unwind: { path: "$eventDetails.organizer", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "eventDetails.department",
          foreignField: "_id",
          as: "eventDetails.department",
        },
      },
      { $unwind: { path: "$eventDetails.department", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "venues",
          localField: "eventDetails.venueName",
          foreignField: "_id",
          as: "eventDetails.venueName",
        },
      },
      { $unwind: { path: "$eventDetails.venueName", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$_id",
          events: { $push: "$eventDetails" },
        },
      },
    ]);

    // If no events found for this sponsor
    if (!assignedEvents || assignedEvents.length === 0 || assignedEvents[0].events.length === 0) {
      return NextResponse.json({ error: "No events found" }, { status: 404 });
    }

    // Return all events assigned to this sponsor
    return NextResponse.json({ success: true, events: assignedEvents[0].events }, { status: 200 });

  } catch (error: any) {
    console.error("Error fetching sponsor events:", error);
    return NextResponse.json({ error: "Failed to fetch sponsor events" }, { status: 500 });
  }
}
