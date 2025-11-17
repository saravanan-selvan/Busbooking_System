import { NextResponse } from "next/server";
import connectToDB from "@/lib/mongodb";
import Bus from "@/models/Bus";
import { verifyToken } from "@/lib/auth"; // You should have a helper to verify JWT token

export async function GET(req) {
  try {
    await connectToDB();
    const token = req.cookies.get("token")?.value;
    const user = verifyToken(token);

    // If user is admin, only return their buses
    if (user && user.role === "admin") {
      const adminId = user.userId || user.id;
      // Return buses created by this admin OR legacy buses without createdBy
      // This allows admins to see existing buses that were created before the createdBy field was added
      const buses = await Bus.find({ 
        $or: [
          { createdBy: adminId },
          { createdBy: { $exists: false } } // Include legacy buses
        ]
      });
      return NextResponse.json({ buses });
    }

    // For regular users or unauthenticated, return all buses (for booking)
    const buses = await Bus.find({});
    return NextResponse.json({ buses });
  } catch (error) {
    console.error("Error fetching buses:", error);
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = verifyToken(token);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDB();
    const body = await req.json();
    // Associate the bus with the admin who created it
    // Use userId from token (login route uses userId) or id (generateToken uses id)
    const adminId = user.userId || user.id;
    const bus = await Bus.create({
      ...body,
      createdBy: adminId
    });
    return NextResponse.json({ bus });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}

