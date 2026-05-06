import AddWorkoutForm from "@/components/AddWorkoutForm";
import WorkoutItem from "@/components/WorkoutItem";
import QuickActions from "@/components/QuickActions";
import CalorieChart from "@/components/CalorieChart";
import type { Workout } from "@/lib/types";

export const dynamic = "force-dynamic";

type StatsData = {
  today_minutes: number;
  today_calories: number;
  week_days: number;
  week_goal: number;
  streak_days: number;
  streak_record: number;
};

export default async function Home() {
  const [workoutsRes, statsRes] = await Promise.all([
    fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/api/workouts`,
      {
        cache: "no-store",
      },
    ),
    fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/api/stats`,
      {
        cache: "no-store",
      },
    ),
  ]);

  const workoutsData = await workoutsRes.json().catch(() => ({}));
  const stats: StatsData = await statsRes.json().catch(() => ({}));
  const workouts: Workout[] = workoutsData.todaysWorkouts ?? [];

  // Safe defaults for stats (prevent "undefined" in UI)
  const safeStats = {
    today_minutes: stats.today_minutes ?? 0,
    today_calories: stats.today_calories ?? 0,
    week_days: stats.week_days ?? 0,
    week_goal: stats.week_goal ?? 5,
    streak_days: stats.streak_days ?? 0,
    streak_record: stats.streak_record ?? 0,
  };

  const today = new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      {/* Header */}
      <header className="bg-[var(--card)] border-b border-[var(--border)] px-6 py-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              แดชบอร์ด
            </h1>
            <p className="text-sm text-[var(--muted)] mt-0.5">{today}</p>
          </div>
          <AddWorkoutForm />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <section className="grid grid-cols-3 gap-4">
          {[
            {
              label: "วันนี้ออกกำลัง",
              value: `${safeStats.today_minutes} นาที`,
              sub: `เผาผลาญ ~${safeStats.today_calories} kcal`,
            },
            {
              label: "สัปดาห์นี้",
              value: `${safeStats.week_days} วัน`,
              sub: `จากเป้าหมาย ${safeStats.week_goal} วัน`,
            },
            {
              label: "ต่อเนื่อง",
              value: `${safeStats.streak_days} วัน`,
              sub: `สถิติสูงสุด ${safeStats.streak_record} วัน`,
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-[var(--card)] rounded-2xl p-5 border border-[var(--border)] hover:border-[var(--primary)]/30 transition-all duration-200 hover:shadow-md"
            >
              <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-[var(--foreground)] mt-2">
                {stat.value}
              </p>
              <p className="text-xs text-[var(--muted)] mt-1">{stat.sub}</p>
            </div>
          ))}
        </section>

        {/* Today&apos;s Workouts */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              กิจกรรมวันนี้
            </h2>
            <button className="text-sm text-[var(--primary)] hover:text-[var(--primary-dark)] font-medium transition-colors">
              ดูทั้งหมด →
            </button>
          </div>
          <div className="space-y-3">
            {workouts.length === 0 ? (
              <div className="bg-[var(--card)] rounded-2xl p-8 border border-dashed border-[var(--border)] text-center">
                <p className="text-4xl mb-3">🏋️</p>
                <p className="text-[var(--muted)] font-medium">
                  ยังไม่มีกิจกรรมวันนี้
                </p>
                <p className="text-sm text-[var(--muted)] mt-1">
                  กดปุ่ม + บันทึกกิจกรรม เพื่อเริ่มต้น
                </p>
              </div>
            ) : (
              workouts.map((w) => <WorkoutItem key={w.id} workout={w} />)
            )}
          </div>
        </section>

        {/* Calorie Chart */}
        <CalorieChart />

        <QuickActions />
      </div>
    </>
  );
}
