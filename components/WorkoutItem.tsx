"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Workout } from "@/lib/types";
import AddWorkoutForm from "./AddWorkoutForm";

export default function WorkoutItem({ workout }: { workout: Workout }) {
  const router = useRouter();
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);

  const openDeleteConfirm = () => {
    setTimeout(() => deleteDialogRef.current?.showModal(), 10);
  };

  const closeDeleteConfirm = () => {
    deleteDialogRef.current?.close();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/workouts?id=${workout.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      closeDeleteConfirm();
      window.dispatchEvent(new CustomEvent("workout-changed"));
      router.refresh();
    } catch {
      alert("เกิดข้อผิดพลาด กรุณาลองอีกครั้ง");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-[var(--card)] rounded-2xl p-4 border border-[var(--border)] flex items-center gap-4 hover:bg-[var(--card-hover)] transition-all duration-200 group">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-[var(--primary-light)] flex items-center justify-center text-xl group-hover:scale-110 transition-transform flex-shrink-0">
          {workout.icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[var(--foreground)] truncate">
            {workout.type}
          </p>
          <p className="text-sm text-[var(--muted)] truncate">
            {workout.detail}
          </p>
        </div>

        {/* Status + Actions */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
            <span className="text-xs text-[var(--muted)] hidden sm:inline">
              เสร็จแล้ว
            </span>
          </div>

          {/* Edit button */}
          <AddWorkoutForm
            editWorkout={workout}
            trigger={
              <button
                type="button"
                className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--primary-light)] transition-all opacity-0 group-hover:opacity-100"
                title="แก้ไข"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            }
          />

          {/* Delete button */}
          <button
            type="button"
            onClick={openDeleteConfirm}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-all opacity-0 group-hover:opacity-100"
            title="ลบ"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Confirm Delete Modal */}
      <dialog
        ref={deleteDialogRef}
        onClick={(e) => {
          if (e.target === deleteDialogRef.current) closeDeleteConfirm();
        }}
        className="backdrop:bg-black/50 bg-transparent max-w-sm w-full mx-4 rounded-2xl"
      >
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-xl text-center">
          <p className="text-4xl mb-3">🗑️</p>
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            ยืนยันการลบ
          </h3>
          <p className="text-sm text-[var(--muted)] mb-6">
            คุณแน่ใจหรือไม่ที่จะลบกิจกรรม
            <br />
            <span className="font-medium text-[var(--foreground)]">
              {workout.icon} {workout.type} — {workout.detail}
            </span>
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeDeleteConfirm}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-[var(--foreground)] text-sm font-medium hover:bg-[var(--card-hover)] transition-all"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-medium transition-all active:scale-[0.98]"
            >
              {deleting ? "กำลังลบ..." : "ยืนยันการลบ"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
