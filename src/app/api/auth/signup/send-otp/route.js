import connectToDB from "@/lib/mongodb";
import Otp from "@/models/Otp";
import { generateOtp } from "@/lib/generateOtp";
import { sendOtpMail } from "@/lib/mailer";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { name, email, phone, password, role } = await req.json();
    
    // Validate email
    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    await connectToDB();

    const otp = generateOtp();

    // Save OTP to DB
    await Otp.findOneAndUpdate(
      { email },
      { otp, createdAt: new Date() },
      { upsert: true, new: true }
    );

    // Send OTP email - fix: pass object with 'to' and 'otp' properties
    const emailSent = await sendOtpMail({ to: email, otp });
    
    if (!emailSent) {
      return NextResponse.json({ 
        message: "Failed to send OTP email. Please check your email configuration." 
      }, { status: 500 });
    }

    return NextResponse.json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json({ 
      message: "Internal server error. Please try again." 
    }, { status: 500 });
  }
}
