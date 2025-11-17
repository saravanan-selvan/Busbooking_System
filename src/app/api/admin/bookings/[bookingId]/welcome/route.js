import { NextResponse } from "next/server";
import connectToDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import { sendWelcomeMail } from "@/lib/mailer";

export async function POST(_req, { params }) {
  const { bookingId } = params;

  try {
    await connectToDB();

    const booking = await Booking.findById(bookingId).populate("busId");

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.isBoarded) {
      return NextResponse.json({
        success: true,
        message: "Passenger already marked as boarded.",
        isBoarded: booking.isBoarded,
        boardedAt: booking.boardedAt,
      });
    }

    const passengerEmail = booking.userInfo?.email;

    if (!passengerEmail) {
      return NextResponse.json(
        { success: false, error: "Passenger email not available." },
        { status: 400 }
      );
    }

    const emailSent = await sendWelcomeMail({
      to: passengerEmail,
      passengerName: booking.userInfo?.name,
      busName: booking.busId?.busName,
      busNumber: booking.busId?.busNumber,
      start: booking.busId?.start,
      end: booking.busId?.end,
      journeyDate: booking.journeyDate,
      startTime: booking.busId?.startTime,
      endTime: booking.busId?.endTime,
    });

    if (!emailSent) {
      return NextResponse.json(
        { success: false, error: "Failed to send welcome email." },
        { status: 500 }
      );
    }

    booking.isBoarded = true;
    booking.boardedAt = new Date();
    await booking.save();

    return NextResponse.json({
      success: true,
      message: "Welcome email sent and passenger marked as boarded.",
      isBoarded: booking.isBoarded,
      boardedAt: booking.boardedAt,
    });
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return NextResponse.json(
      { success: false, error: "Something went wrong while welcoming passenger." },
      { status: 500 }
    );
  }
}

