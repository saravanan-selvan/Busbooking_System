// lib/mailer.js
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,     // Your Gmail
    pass: process.env.EMAIL_PASS,     // App password
  },
});

export const sendOtpMail = async ({ to, otp }) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: "EchoBus - OTP Verification",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2980b9;">EchoBus OTP Verification</h2>
          <p>Your OTP for verification is: <strong style="font-size: 20px; color: #e74c3c;">${otp}</strong></p>
          <p>This OTP is valid for 5 minutes.</p>
          <p>If you didn't request this OTP, please ignore this email.</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;">
          <p style="color: #7f8c8d; font-size: 12px;">This is an automated email, please do not reply.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error("Send OTP email error:", err);
    return false;
  }
};

export const sendMailWithAttachment = async ({ to, subject, text, filename, content }) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      attachments: [
        {
          filename,
          content,
          contentType: 'application/pdf'
        }
      ]
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error("Send email with attachment error:", err);
    return false;
  }
};

export const sendWelcomeMail = async ({
  to,
  passengerName = "Passenger",
  busName = "your bus",
  busNumber = "",
  start,
  end,
  journeyDate,
  startTime,
  endTime,
}) => {
  try {
    const formattedDate = journeyDate
      ? new Date(journeyDate).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "your travel date";

    const formattedTimes = [startTime, endTime].filter(Boolean).join(" - ");

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: `Welcome aboard ${busName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 1.5rem; border-radius: 16px; border: 1px solid #ecf0f1;">
          <h2 style="color: #2c3e50;">Hello ${passengerName},</h2>
          <p style="font-size: 16px; color: #34495e;">
            We're excited to welcome you on board <strong>${busName}${busNumber ? ` (${busNumber})` : ""}</strong>.
          </p>
          <div style="margin: 1.5rem 0; padding: 1rem; background: #f4f6fb; border-radius: 12px; border: 1px dashed #95a5a6;">
            <p style="margin: 0.4rem 0;"><strong>Route:</strong> ${start || "Start"} → ${end || "Destination"}</p>
            <p style="margin: 0.4rem 0;"><strong>Date:</strong> ${formattedDate}</p>
            ${formattedTimes ? `<p style="margin: 0.4rem 0;"><strong>Timing:</strong> ${formattedTimes}</p>` : ""}
          </div>
          <p style="font-size: 16px; color: #34495e;">We wish you a safe and comfortable journey.</p>
          <p style="margin-top: 2rem; font-size: 14px; color: #7f8c8d;">Thank you for choosing EchoBus.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error("Send welcome email error:", err);
    return false;
  }
};
