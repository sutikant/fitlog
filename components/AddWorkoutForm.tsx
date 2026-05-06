"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Workout } from "@/lib/types";

const WORKOUT_PRESETS = [
  { type: "วิ่ง", icon: "🏃", detail: "5 km", minutes: 30, calories: 320 },
  {
    type: "เวทเทรนนิ่ง",
    icon: "💪",
    detail: "Upper Body",
    minutes: 45,
    calories: 280,
  },
  {
    type: "โยคะ",
    icon: "🧘",
    detail: "Vinyasa Flow",
    minutes: 30,
    calories: 150,
  },
  {
    type: "ว่ายน้ำ",
    icon: "🏊",
    detail: "ฟรีสไตล์",
    minutes: 40,
    calories: 350,
  },
  {
    type: "ปั่นจักรยาน",
    icon: "🚴",
    detail: "ปั่นเฉลี่ย",
    minutes: 45,
    calories: 400,
  },
  { type: "เดิน", icon: "🚶", detail: "เดินเร็ว", minutes: 20, calories: 100 },
  {
    type: "HIIT",
    icon: "🔥",
    detail: "Interval Training",
    minutes: 25,
    calories: 300,
  },
  {
    type: "พิลาทิส",
    icon: "🤸",
    detail: "Full Body",
    minutes: 35,
    calories: 200,
  },
];

type Props = {
  /** ถ้าส่ง workout มา = โหมดแก้ไข, ไม่ส่ง = โหมดเพิ่มใหม่ */
  editWorkout?: Workout | null;
  trigger?: React.ReactNode;
};

export default function AddWorkoutForm({ editWorkout, trigger }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEditMode = !!editWorkout;

  const [form, setForm] = useState({
    type: "",
    detail: "",
    icon: "💪",
    duration_minutes: 30,
    calories_burned: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (isOpen && editWorkout) {
      setForm({
        type: editWorkout.type,
        detail: editWorkout.detail,
        icon: editWorkout.icon,
        duration_minutes: editWorkout.duration_minutes,
        calories_burned: editWorkout.calories_burned?.toString() ?? "",
      });
    } else if (isOpen && !editWorkout) {
      setForm({
        type: "",
        detail: "",
        icon: "💪",
        duration_minutes: 30,
        calories_burned: "",
      });
    }
  }, [isOpen, editWorkout]);

  const openDialog = () => {
    setIsOpen(true);
    setTimeout(() => dialogRef.current?.showModal(), 10);
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setIsOpen(false);
  };

  const selectPreset = (preset: (typeof WORKOUT_PRESETS)[0]) => {
    setForm({
      type: preset.type,
      detail: preset.detail,
      icon: preset.icon,
      duration_minutes: preset.minutes,
      calories_burned: preset.calories.toString(),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.type || !form.detail || !form.duration_minutes) return;

    setSubmitting(true);
    try {
      const url = isEditMode
        ? `/api/workouts?id=${editWorkout!.id}`
        : "/api/workouts";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          detail: form.detail,
          icon: form.icon,
          duration_minutes: form.duration_minutes,
          calories_burned: form.calories_burned
            ? parseInt(form.calories_burned)
            : undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      closeDialog();
      window.dispatchEvent(new CustomEvent("workout-changed"));
      router.refresh();
    } catch {
      alert("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Trigger */}
      {trigger ? (
        <div onClick={openDialog}>{trigger}</div>
      ) : (
        <button
          onClick={openDialog}
          className="bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
        >
          + บันทึกกิจกรรม
        </button>
      )}

      {/* Modal */}
      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDialog();
        }}
        className="backdrop:bg-black/50 bg-transparent max-w-lg w-full mx-4 rounded-2xl"
      >
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-xl w-full"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              {isEditMode ? "แก้ไขกิจกรรม" : "บันทึกกิจกรรม"}
            </h2>
            <button
              type="button"
              onClick={closeDialog}
              className="text-[var(--muted)] hover:text-[var(--foreground)] text-xl leading-none transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Presets – only show in add mode */}
          {!isEditMode && (
            <div className="mb-5">
              <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide mb-2">
                เลือกด่วน
              </p>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_PRESETS.map((preset) => (
                  <button
                    key={preset.type}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                      form.type === preset.type
                        ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]"
                        : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--primary)]/50"
                    }`}
                  >
                    {preset.icon} {preset.type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                ประเภทกิจกรรม *
              </label>
              <input
                type="text"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                placeholder="เช่น วิ่ง, เวทเทรนนิ่ง, โยคะ"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                รายละเอียด *
              </label>
              <input
                type="text"
                value={form.detail}
                onChange={(e) => setForm({ ...form, detail: e.target.value })}
                placeholder="เช่น 5 km, Upper Body, Vinyasa Flow"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ไอคอน
                </label>
                <input
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="🏃"
                  maxLength={2}
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm text-center text-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                  ระยะเวลา (นาที) *
                </label>
                <input
                  type="number"
                  value={form.duration_minutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duration_minutes: parseInt(e.target.value) || 0,
                    })
                  }
                  min={1}
                  max={999}
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
                แคลอรี่ที่เผาผลาญ (kcal)
              </label>
              <input
                type="number"
                value={form.calories_burned}
                onChange={(e) =>
                  setForm({ ...form, calories_burned: e.target.value })
                }
                placeholder="เช่น 320"
                min={0}
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-medium text-sm transition-all duration-200 active:scale-[0.98]"
          >
            {submitting
              ? "กำลังบันทึก..."
              : isEditMode
                ? "บันทึกการแก้ไข"
                : "บันทึกกิจกรรม"}
          </button>
        </form>
      </dialog>
    </>
  );
}
