import { NextResponse } from "next/server";
import connectToDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Bus from "@/models/Bus";

export async function GET(req) {
  try {
    await connectToDB();

    // Get busId from query parameters if provided
    const { searchParams } = new URL(req.url);
    const busId = searchParams.get("busId");

    // Build query - filter by busId if provided
    const query = busId ? { busId } : {};

    // Fetch bookings with populated bus details
    const bookings = await Booking.find(query)
      .populate("busId", "busNumber busName start end startTime endTime driverName driverPhone")
      .sort({ journeyDate: -1, createdAt: -1 });

    return NextResponse.json({ 
      success: true,
      bookings: bookings.map(booking => ({
        _id: booking._id,
        busId: booking.busId ? {
          _id: booking.busId._id,
          busNumber: booking.busId.busNumber,
          busName: booking.busId.busName,
          start: booking.busId.start,
          end: booking.busId.end,
          startTime: booking.busId.startTime,
          endTime: booking.busId.endTime,
          driverName: booking.busId.driverName,
          driverPhone: booking.busId.driverPhone
        } : null,
        userInfo: booking.userInfo,
        journeyDate: booking.journeyDate,
        totalAmount: booking.totalAmount,
        selectedSeats: booking.selectedSeats,
        status: booking.status,
        isBoarded: booking.isBoarded,
        boardedAt: booking.boardedAt,
        paymentId: booking.paymentId,
        createdAt: booking.createdAt,
        updatedAt: booking.updatedAt
      }))
    });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

