import { NextResponse } from "next/server";
import { getWorkoutStats, initDatabase } from "@/lib/db";

export async function GET() {
  try {
    await initDatabase();
    const stats = await getWorkoutStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
