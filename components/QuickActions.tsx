"use client";

import { useRouter } from "next/navigation";

const QUICK_ACTIONS = [
  {
    label: "วิ่ง",
    icon: "🏃",
    color:
      "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-400",
    preset: {
      type: "วิ่ง",
      detail: "5 km",
      icon: "🏃",
      duration_minutes: 30,
      calories_burned: 320,
    },
  },
  {
    label: "ว่ายน้ำ",
    icon: "🏊",
    color:
      "bg-cyan-50 text-cyan-600 hover:bg-cyan-100 dark:bg-cyan-950 dark:text-cyan-400",
    preset: {
      type: "ว่ายน้ำ",
      detail: "ฟรีสไตล์",
      icon: "🏊",
      duration_minutes: 40,
      calories_burned: 350,
    },
  },
  {
    label: "ปั่นจักรยาน",
    icon: "🚴",
    color:
      "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-400",
    preset: {
      type: "ปั่นจักรยาน",
      detail: "ปั่นเฉลี่ย",
      icon: "🚴",
      duration_minutes: 45,
      calories_burned: 400,
    },
  },
  {
    label: "เดิน",
    icon: "🚶",
    color:
      "bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-400",
    preset: {
      type: "เดิน",
      detail: "เดินเร็ว",
      icon: "🚶",
      duration_minutes: 20,
      calories_burned: 100,
    },
  },
];

export default function QuickActions() {
  const router = useRouter();

  const quickAdd = async (preset: (typeof QUICK_ACTIONS)[0]["preset"]) => {
    try {
      await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preset),
      });
      window.dispatchEvent(new CustomEvent("workout-changed"));
      router.refresh();
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  return (
    <section className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-5">
      <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
        เริ่มออกกำลังกายด่วน
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.label}
            onClick={() => quickAdd(action.preset)}
            className={`flex flex-col items-center gap-2 py-4 px-3 rounded-xl font-medium text-sm transition-all duration-200 active:scale-95 cursor-pointer ${action.color}`}
          >
            <span className="text-2xl">{action.icon}</span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
