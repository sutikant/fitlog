import { NextResponse } from "next/server";
import { sql } from "kysely";
import { db, initDatabase } from "@/lib/db";

export type DailyCalorieData = {
  date: string;       // "YYYY-MM-DD"
  dayLabel: string;   // "จ", "อ", "พ" ...
  calories: number;
  minutes: number;
};

export type CalorieSummary = {
  days: DailyCalorieData[];
  totalCalories: number;
  totalMinutes: number;
  activeDays: number;
};

export async function GET(request: Request) {
  try {
    await initDatabase();
    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()));
    const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1));

    // Validate
    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json(
        { error: "Invalid year or month" },
        { status: 400 },
      );
    }

    // Build the date range for the month
    const monthStr = `${year}-${String(month).padStart(2, "0")}`;
    const startDate = `${monthStr}-01`;
    // Calculate last day of month
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${monthStr}-${String(lastDay).padStart(2, "0")}`;

    // Query daily aggregates
    const result = await sql<{
      date: string;
      total_calories: number;
      total_minutes: number;
    }>`
      SELECT
        date(created_at) as date,
        COALESCE(SUM(calories_burned), 0) as total_calories,
        COALESCE(SUM(duration_minutes), 0) as total_minutes
      FROM workouts
      WHERE date(created_at) >= ${startDate}
        AND date(created_at) <= ${endDate}
      GROUP BY date(created_at)
      ORDER BY date(created_at) ASC
    `.execute(db);

    // Build a map of existing data
    const dataMap = new Map<string, { calories: number; minutes: number }>();
    for (const row of result.rows) {
      dataMap.set(row.date, {
        calories: Number(row.total_calories),
        minutes: Number(row.total_minutes),
      });
    }

    // Generate all days of the month
    const dayNames = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
    const days: DailyCalorieData[] = [];
    for (let d = 1; d <= lastDay; d++) {
      const dateStr = `${monthStr}-${String(d).padStart(2, "0")}`;
      const dt = new Date(year, month - 1, d);
      const dayLabel = dayNames[dt.getDay()];
      const existing = dataMap.get(dateStr);
      days.push({
        date: dateStr,
        dayLabel,
        calories: existing?.calories ?? 0,
        minutes: existing?.minutes ?? 0,
      });
    }

    const summary: CalorieSummary = {
      days,
      totalCalories: days.reduce((s, d) => s + d.calories, 0),
      totalMinutes: days.reduce((s, d) => s + d.minutes, 0),
      activeDays: days.filter((d) => d.calories > 0).length,
    };

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching calorie data:", error);
    return NextResponse.json(
      { error: "Failed to fetch calorie data" },
      { status: 500 },
    );
  }
}
