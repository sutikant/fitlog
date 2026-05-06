import { Kysely, sql, Generated } from "kysely";
import { LibsqlDialect } from "@libsql/kysely-libsql";

// ─── Database Schema Types ─────────────────────────────────────────
export interface WorkoutsTable {
  id: Generated<number>;
  type: string;
  detail: string;
  icon: string;
  duration_minutes: number;
  calories_burned: number | null;
  created_at: Generated<string>;
}

export interface WorkoutStatsTable {
  id: Generated<number>;
  stat_date: string;
  total_minutes: number;
  total_calories: number;
  session_count: number;
}

export interface Database {
  workouts: WorkoutsTable;
  workout_stats: WorkoutStatsTable;
}

// ─── DB Instance ───────────────────────────────────────────────────
const dialect = new LibsqlDialect({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

export const db = new Kysely<Database>({ dialect });

// ─── Seed / Init ───────────────────────────────────────────────────
export async function initDatabase() {
  await db.schema
    .createTable("workouts")
    .ifNotExists()
    .addColumn("id", "integer", (col) => col.primaryKey().autoIncrement())
    .addColumn("type", "text", (col) => col.notNull())
    .addColumn("detail", "text", (col) => col.notNull())
    .addColumn("icon", "text", (col) => col.notNull().defaultTo("💪"))
    .addColumn("duration_minutes", "integer", (col) =>
      col.notNull().defaultTo(30),
    )
    .addColumn("calories_burned", "integer")
    .addColumn("created_at", "text", (col) =>
      col.notNull().defaultTo(sql`(datetime('now'))`),
    )
    .execute();

  await db.schema
    .createTable("workout_stats")
    .ifNotExists()
    .addColumn("id", "integer", (col) => col.primaryKey().autoIncrement())
    .addColumn("stat_date", "text", (col) => col.notNull().unique())
    .addColumn("total_minutes", "integer", (col) => col.notNull().defaultTo(0))
    .addColumn("total_calories", "integer", (col) => col.notNull().defaultTo(0))
    .addColumn("session_count", "integer", (col) => col.notNull().defaultTo(0))
    .execute();
}

// ─── Workouts CRUD ─────────────────────────────────────────────────
export async function getTodaysWorkouts() {
  const result = await db
    .selectFrom("workouts")
    .selectAll()
    .where(sql`date(created_at)`, "=", sql`date('now')`)
    .orderBy("created_at", "desc")
    .execute();
  return result;
}

export async function getAllWorkouts() {
  const result = await db
    .selectFrom("workouts")
    .selectAll()
    .orderBy("created_at", "desc")
    .limit(50)
    .execute();
  return result;
}

export async function addWorkout(workout: {
  type: string;
  detail: string;
  icon: string;
  duration_minutes: number;
  calories_burned?: number;
}) {
  await db
    .insertInto("workouts")
    .values({
      type: workout.type,
      detail: workout.detail,
      icon: workout.icon,
      duration_minutes: workout.duration_minutes,
      calories_burned: workout.calories_burned ?? null,
    })
    .execute();
}

export async function updateWorkout(
  id: number,
  data: {
    type: string;
    detail: string;
    icon: string;
    duration_minutes: number;
    calories_burned?: number | null;
  },
) {
  await db
    .updateTable("workouts")
    .set({
      type: data.type,
      detail: data.detail,
      icon: data.icon,
      duration_minutes: data.duration_minutes,
      calories_burned: data.calories_burned ?? null,
    })
    .where("id", "=", id)
    .execute();
}

export async function deleteWorkout(id: number) {
  await db.deleteFrom("workouts").where("id", "=", id).execute();
}

// ─── Stats ─────────────────────────────────────────────────────────
export async function getWorkoutStats() {
  // Today stats
  let todayMinutes = 0;
  let todayCalories = 0;
  try {
    const todayResult = await db
      .selectFrom("workouts")
      .select([
        sql<number>`COALESCE(SUM(duration_minutes), 0)`.as("total_minutes"),
        sql<number>`COALESCE(SUM(calories_burned), 0)`.as("total_calories"),
      ])
      .where(sql`date(created_at)`, "=", sql`date('now')`)
      .executeTakeFirst();
    todayMinutes = Number(todayResult?.total_minutes ?? 0);
    todayCalories = Number(todayResult?.total_calories ?? 0);
  } catch {
    // silently fall back to 0
  }

  // This week stats
  let weekDays = 0;
  try {
    const weekResult = await sql<{ days_count: number }>`
      SELECT COUNT(DISTINCT date(created_at)) as days_count
      FROM workouts
      WHERE created_at >= date('now', 'weekday 0', '-7 days')
        AND created_at < date('now', '+1 day')
    `.execute(db);
    weekDays = Number(weekResult.rows[0]?.days_count ?? 0);
  } catch {
    // silently fall back to 0
  }

  // Streak calculation
  let streak = 0;
  try {
    const streakResult = await sql<{ streak: number }>`
      WITH RECURSIVE dates AS (
        SELECT date('now') as dt
        UNION ALL
        SELECT date(dt, '-1 day') FROM dates
        WHERE dt > (SELECT COALESCE(MIN(date(created_at)), date('now')) FROM workouts)
      )
      SELECT COUNT(*) as streak
      FROM dates d
      WHERE EXISTS (
        SELECT 1 FROM workouts WHERE date(created_at) = d.dt
      )
      AND d.dt >= (
        SELECT COALESCE(MAX(CASE WHEN missing THEN dt ELSE NULL END), date('now'))
        FROM (
          SELECT dt,
                 NOT EXISTS (SELECT 1 FROM workouts WHERE date(created_at) = d.dt) as missing
          FROM dates d
        )
      )
    `.execute(db);
    streak = Number(streakResult.rows[0]?.streak ?? 0);
  } catch {
    // silently fall back to 0
  }

  return {
    today_minutes: todayMinutes,
    today_calories: todayCalories,
    week_days: weekDays,
    week_goal: 5,
    streak_days: streak,
    streak_record: Math.max(streak, 14),
  };
}
