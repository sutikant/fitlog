"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type {
  CalorieSummary,
  DailyCalorieData,
} from "@/app/api/calories/route";

const MONTHS_TH = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

export default function CalorieChart() {
  const now = new Date();
  const router = useRouter();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState<CalorieSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // Available years: current year and previous year
  const years = [now.getFullYear() - 1, now.getFullYear()];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/calories?year=${year}&month=${month}`);
      if (res.ok) {
        const json: CalorieSummary = await res.json();
        setData(json);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  // Re-fetch on mount and whenever year/month changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Re-fetch whenever the route is refreshed (after add/edit/delete)
  useEffect(() => {
    const handleRefresh = () => fetchData();
    // Listen for route changes (Next.js fires popstate on soft navigations)
    window.addEventListener("popstate", handleRefresh);
    // Also listen for a custom event we'll dispatch from AddWorkoutForm/WorkoutItem
    window.addEventListener("workout-changed", handleRefresh);
    return () => {
      window.removeEventListener("popstate", handleRefresh);
      window.removeEventListener("workout-changed", handleRefresh);
    };
  }, [fetchData]);

  const maxCalories = data
    ? Math.max(...data.days.map((d) => d.calories), 1)
    : 1;

  // Split days into weeks for display
  const weeks: DailyCalorieData[][] = [];
  if (data) {
    let week: DailyCalorieData[] = [];
    // Pad first week with empty slots
    const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
    for (let i = 0; i < firstDay; i++) {
      week.push({ date: "", dayLabel: "", calories: 0, minutes: 0 });
    }
    for (const day of data.days) {
      week.push(day);
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    if (week.length > 0) {
      weeks.push(week);
    }
  }

  return (
    <section className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-5">
      {/* Header + Filters */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            🔥 สรุปแคลอรี่รายวัน
          </h2>
          {data && (
            <p className="text-xs text-[var(--muted)] mt-0.5">
              เผาผลาญทั้งหมด{" "}
              <span className="font-medium text-[var(--foreground)]">
                {data.totalCalories.toLocaleString()}
              </span>{" "}
              kcal ·{" "}
              <span className="font-medium text-[var(--foreground)]">
                {data.activeDays}
              </span>{" "}
              วันจาก {data.days.length} วัน
            </p>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 appearance-none cursor-pointer"
          >
            {MONTHS_TH.map((name, i) => (
              <option key={i + 1} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 appearance-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !data || data.days.every((d) => d.calories === 0) ? (
        <div className="py-12 text-center">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-[var(--muted)] font-medium">
            ไม่มีข้อมูลในเดือนนี้
          </p>
          <p className="text-xs text-[var(--muted)] mt-1">
            เริ่มบันทึกกิจกรรมเพื่อดูกราฟสรุป
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {/* Weeks */}
          {weeks.map((week, wi) => (
            <div key={wi} className="flex items-stretch gap-1">
              {week.map((day, di) => {
                const barHeight =
                  day.calories > 0
                    ? Math.max(4, (day.calories / maxCalories) * 100)
                    : 0;

                return (
                  <div
                    key={di}
                    className="flex-1 flex flex-col items-center gap-1 min-w-0"
                  >
                    {/* Bar */}
                    <div
                      className="w-full flex justify-center"
                      style={{ height: 100 }}
                    >
                      {day.calories > 0 && (
                        <div className="relative group w-full max-w-[28px] flex justify-center">
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[var(--primary)] to-[var(--accent)] transition-all duration-300 hover:opacity-80 cursor-pointer"
                            style={{
                              height: `${barHeight}%`,
                              alignSelf: "flex-end",
                            }}
                          />
                          {/* Tooltip */}
                          <div className="absolute bottom-full mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            <div className="bg-[var(--foreground)] text-[var(--background)] text-[10px] font-medium px-2 py-1 rounded-md whitespace-nowrap shadow-lg">
                              {day.calories.toLocaleString()} kcal ·{" "}
                              {day.minutes} นาที
                            </div>
                          </div>
                        </div>
                      )}
                      {/* Empty placeholder to keep alignment */}
                      {day.calories === 0 && day.date && (
                        <div className="w-full max-w-[28px]" />
                      )}
                    </div>

                    {/* Day label */}
                    <span
                      className={`text-[10px] font-medium leading-none ${
                        day.dayLabel === "ส" || day.dayLabel === "อา"
                          ? "text-red-400"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      {day.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
