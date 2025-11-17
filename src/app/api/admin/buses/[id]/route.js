import { NextResponse } from "next/server";
import connectToDB from "@/lib/mongodb";
import Bus from "@/models/Bus";
import { verifyToken } from "@/lib/auth";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = verifyToken(token);

    if (!user || user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDB();
    const { id } = params;

    // Find the bus and check if it belongs to this admin
    const bus = await Bus.findById(id);
    
    if (!bus) {
      return NextResponse.json({ error: "Bus not found" }, { status: 404 });
    }

    // Check if the bus belongs to this admin
    // Use userId from token (login route uses userId) or id (generateToken uses id)
    const adminId = user.userId || user.id;
    
    // If bus has no createdBy (legacy bus), don't allow deletion for security
    if (!bus.createdBy) {
      return NextResponse.json({ 
        error: "Cannot delete legacy bus. Please contact system administrator." 
      }, { status: 403 });
    }
    
    // Check if the bus belongs to this admin
    if (String(bus.createdBy) !== String(adminId)) {
      return NextResponse.json({ 
        error: "Unauthorized - You can only delete your own buses" 
      }, { status: 403 });
    }

    // Delete the bus
    await Bus.findByIdAndDelete(id);
    return NextResponse.json({ message: "Bus deleted successfully" });
  } catch (error) {
    console.error("Error deleting bus:", error);
    return NextResponse.json({ error: "Failed to delete bus" }, { status: 500 });
  }
}