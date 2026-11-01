import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest) {
  try {
    const db = await getDatabase();
    const bookings = db.collection("bookings");

    // Delete all test booking inquiries matching our test domain
    const result = await bookings.deleteMany({
      email: { $regex: /@biddroho\.test$/i },
    });

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${result.deletedCount} test booking records from database.`,
      deletedCount: result.deletedCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to clean up test records" },
      { status: 500 },
    );
  }
}
