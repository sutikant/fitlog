import type { ReportData } from "@/app/api/report/route";

export const dynamic = "force-dynamic";

export default async function ReportPage() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/api/report`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    return (
      <>
        <header className="bg-[var(--card)] border-b border-[var(--border)] px-6 py-5">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              รายงานสรุป
            </h1>
          </div>
        </header>
        <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
          <div className="bg-[var(--card)] rounded-2xl p-12 border border-dashed border-[var(--border)] text-center">
            <p className="text-5xl mb-4">⚠️</p>
            <p className="text-[var(--muted)] font-medium text-lg">
              เกิดข้อผิดพลาดในการโหลดข้อมูล
            </p>
          </div>
        </div>
      </>
    );
  }

  const data: ReportData = await res.json();
  const {
    totalSessions,
    totalMinutes,
    totalCalories,
    topTypes,
    dailyLog,
    recentWorkouts,
  } = data;

  return (
    <>
      {/* Header */}
      <header className="bg-[var(--card)] border-b border-[var(--border)] px-6 py-5">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            รายงานสรุป
          </h1>
          <p className="text-sm text-[var(--muted)] mt-0.5">
            ภาพรวมการออกกำลังกายทั้งหมด{" "}
            {totalSessions > 0 ? `• ${totalSessions} ครั้ง` : ""}
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-8 space-y-8">
        {totalSessions === 0 ? (
          <div className="bg-[var(--card)] rounded-2xl p-12 border border-dashed border-[var(--border)] text-center">
            <p className="text-5xl mb-4">📊</p>
            <p className="text-[var(--muted)] font-medium text-lg">
              ยังไม่มีข้อมูลการออกกำลังกาย
            </p>
            <p className="text-sm text-[var(--muted)] mt-2">
              เริ่มบันทึกกิจกรรมที่แดชบอร์ดเพื่อดูรายงานสรุป
            </p>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[var(--card)] rounded-2xl p-5 border border-[var(--border)]">
                <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide">
                  ครั้งทั้งหมด
                </p>
                <p className="text-3xl font-bold text-[var(--foreground)] mt-2">
                  {totalSessions}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">ครั้ง</p>
              </div>
              <div className="bg-[var(--card)] rounded-2xl p-5 border border-[var(--border)]">
                <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide">
                  เวลาทั้งหมด
                </p>
                <p className="text-3xl font-bold text-[var(--foreground)] mt-2">
                  {totalMinutes}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">นาที</p>
              </div>
              <div className="bg-[var(--card)] rounded-2xl p-5 border border-[var(--border)]">
                <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide">
                  แคลอรี่ทั้งหมด
                </p>
                <p className="text-3xl font-bold text-[var(--foreground)] mt-2">
                  ~{totalCalories.toLocaleString()}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">kcal</p>
              </div>
            </section>

            {/* Top Activities */}
            <section>
              <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                ประเภทกิจกรรมยอดนิยม
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {topTypes.map((t) => {
                  const maxMinutes = topTypes[0].minutes;
                  const barPercent = Math.round((t.minutes / maxMinutes) * 100);
                  return (
                    <div
                      key={t.type}
                      className="bg-[var(--card)] rounded-2xl p-4 border border-[var(--border)]"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{t.icon}</span>
                        <div>
                          <p className="font-semibold text-[var(--foreground)]">
                            {t.type}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {t.count} ครั้ง
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-[var(--muted-bg)] rounded-full h-2">
                        <div
                          className="bg-[var(--primary)] h-2 rounded-full transition-all"
                          style={{ width: `${barPercent}%` }}
                        />
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-1.5">
                        {t.minutes} นาที
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Daily Log */}
            <section>
              <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                บันทึกรายวัน (14 วันล่าสุด)
              </h2>
              <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden">
                <div className="divide-y divide-[var(--border)]">
                  {dailyLog.map((day) => {
                    const d = new Date(day.date + "T00:00:00");
                    const dayName = d.toLocaleDateString("th-TH", {
                      weekday: "short",
                    });
                    const dateStr = d.toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "short",
                    });
                    return (
                      <div
                        key={day.date}
                        className="flex items-center justify-between px-5 py-3 hover:bg-[var(--card-hover)] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[var(--muted)] w-8">
                            {dayName}
                          </span>
                          <span className="text-sm font-medium text-[var(--foreground)]">
                            {dateStr}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-[var(--muted)]">
                            {day.sessions} ครั้ง
                          </span>
                          <span className="font-medium text-[var(--foreground)]">
                            {day.minutes} นาที
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Recent Workouts */}
            <section>
              <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                กิจกรรมล่าสุด
              </h2>
              <div className="space-y-2">
                {recentWorkouts.map((w) => {
                  const d = new Date(w.created_at + "Z");
                  const timeStr = d.toLocaleTimeString("th-TH", {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  return (
                    <div
                      key={w.id}
                      className="bg-[var(--card)] rounded-2xl p-4 border border-[var(--border)] flex items-center gap-4 hover:bg-[var(--card-hover)] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[var(--primary-light)] flex items-center justify-center text-lg">
                        {w.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[var(--foreground)] truncate">
                          {w.type}
                        </p>
                        <p className="text-xs text-[var(--muted)] truncate">
                          {w.detail}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-medium text-[var(--foreground)]">
                          {w.duration_minutes} นาที
                        </p>
                        <p className="text-xs text-[var(--muted)]">{timeStr}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
