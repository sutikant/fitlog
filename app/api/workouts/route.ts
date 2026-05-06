import { NextResponse } from "next/server";
import {
  getTodaysWorkouts,
  addWorkout,
  getAllWorkouts,
  updateWorkout,
  deleteWorkout,
  initDatabase,
} from "@/lib/db";

export async function GET() {
  try {
    await initDatabase();
    const [todaysWorkouts, allWorkouts] = await Promise.all([
      getTodaysWorkouts(),
      getAllWorkouts(),
    ]);
    return NextResponse.json({ todaysWorkouts, allWorkouts });
  } catch (error) {
    console.error("Error fetching workouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch workouts" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await initDatabase();
    const body = await request.json();
    const { type, detail, icon, duration_minutes, calories_burned } = body;

    if (!type || !detail || !duration_minutes) {
      return NextResponse.json(
        { error: "Missing required fields: type, detail, duration_minutes" },
        { status: 400 },
      );
    }

    await addWorkout({
      type,
      detail,
      icon: icon || "💪",
      duration_minutes,
      calories_burned,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error adding workout:", error);
    return NextResponse.json(
      { error: "Failed to add workout" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    await initDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Missing id parameter" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { type, detail, icon, duration_minutes, calories_burned } = body;

    if (!type || !detail || !duration_minutes) {
      return NextResponse.json(
        { error: "Missing required fields: type, detail, duration_minutes" },
        { status: 400 },
      );
    }

    await updateWorkout(parseInt(id), {
      type,
      detail,
      icon: icon || "💪",
      duration_minutes,
      calories_burned,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating workout:", error);
    return NextResponse.json(
      { error: "Failed to update workout" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Missing id parameter" },
        { status: 400 },
      );
    }
    await deleteWorkout(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting workout:", error);
    return NextResponse.json(
      { error: "Failed to delete workout" },
      { status: 500 },
    );
  }
}
