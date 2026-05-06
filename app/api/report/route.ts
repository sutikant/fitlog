import { NextResponse } from "next/server";
import { getAllWorkouts, initDatabase } from "@/lib/db";

export type ReportData = {
  totalSessions: number;
  totalMinutes: number;
  totalCalories: number;
  topTypes: { type: string; count: number; minutes: number; icon: string }[];
  dailyLog: { date: string; sessions: number; minutes: number }[];
  recentWorkouts: {
    id: number;
    type: string;
    detail: string;
    icon: string;
    duration_minutes: number;
    calories_burned: number | null;
    created_at: string;
  }[];
};

export async function GET() {
  try {
    await initDatabase();
    const allWorkouts = await getAllWorkouts();

    const totalSessions = allWorkouts.length;
    const totalMinutes = allWorkouts.reduce((sum, w) => sum + w.duration_minutes, 0);
    const totalCalories = allWorkouts.reduce(
      (sum, w) => sum + (w.calories_burned ?? 0),
      0
    );

    // Group by type
    const typeMap = new Map<string, { count: number; minutes: number; icon: string }>();
    for (const w of allWorkouts) {
      const existing = typeMap.get(w.type) ?? {
        count: 0,
        minutes: 0,
        icon: w.icon,
      };
      existing.count++;
      existing.minutes += w.duration_minutes;
      typeMap.set(w.type, existing);
    }
    const topTypes = [...typeMap.entries()]
      .map(([type, data]) => ({ type, ...data }))
      .sort((a, b) => b.minutes - a.minutes);

    // Group by date
    const dateMap = new Map<string, { sessions: number; minutes: number }>();
    for (const w of allWorkouts) {
      const date = w.created_at.split(" ")[0];
      const existing = dateMap.get(date) ?? { sessions: 0, minutes: 0 };
      existing.sessions++;
      existing.minutes += w.duration_minutes;
      dateMap.set(date, existing);
    }
    const dailyLog = [...dateMap.entries()]
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);

    const recentWorkouts = allWorkouts.slice(0, 10);

    const reportData: ReportData = {
      totalSessions,
      totalMinutes,
      totalCalories,
      topTypes,
      dailyLog,
      recentWorkouts,
    };

    return NextResponse.json(reportData);
  } catch (error) {
    console.error("Error fetching report data:", error);
    return NextResponse.json(
      { error: "Failed to fetch report data" },
      { status: 500 }
    );
  }
}
