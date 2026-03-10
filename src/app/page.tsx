"use client";

import { useStore } from "@/store/useStore";
import { format } from "date-fns";
import Link from "next/link";

export default function Home() {
  const { workouts, meals, plans, diary, bodyWeights, targets, isSyncing } = useStore();
  const today = format(new Date(), "yyyy-MM-dd");

  const todayW = workouts.filter((w) => w.date === today);
  const todayM = meals.filter((m) => m.date === today);
  const cal = todayM.reduce((s, m) => s + m.calories, 0);
  const pro = todayM.reduce((s, m) => s + m.protein, 0);
  const currentPlan = plans.length > 0 ? plans[plans.length - 1] : null;
  const todayDiary = diary.find((d) => d.date === today);
  const latestWeight = bodyWeights.length > 0 ? bodyWeights[bodyWeights.length - 1] : null;

  const calPct = Math.min(100, Math.round((cal / targets.calories) * 100));
  const proPct = Math.min(100, Math.round((pro / targets.protein) * 100));

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-[28px] font-bold text-white tracking-tight">Today</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{format(new Date(), "EEEE, MMMM d")}</p>
        </div>
        {isSyncing && (
          <span className="text-xs text-zinc-500 bg-zinc-800 px-3 py-1 rounded-full">syncing...</span>
        )}
      </div>

      {/* Plan Card */}
      {currentPlan ? (
        <Link href="/gym" className="block mb-5 rounded-2xl p-5 active:scale-[0.98] transition-transform"
          style={{ background: "linear-gradient(135deg, #059669, #047857)" }}>
          <p className="text-emerald-200/70 text-xs font-semibold uppercase tracking-wide">Current Plan</p>
          <p className="font-bold text-xl text-white mt-1">{currentPlan.type}</p>
          <p className="text-emerald-100 text-sm mt-0.5">{currentPlan.goal}</p>
        </Link>
      ) : (
        <Link href="/gym" className="card mb-5 block active:scale-[0.98] transition-transform">
          <p className="section-label">Plan</p>
          <p className="text-zinc-500 text-sm mt-1">No plan set. Tap to create one.</p>
        </Link>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <Link href="/gym" className="card active:scale-[0.98] transition-transform text-center">
          <p className="section-label">Weight</p>
          {latestWeight ? (
            <p className="text-2xl font-bold text-white mt-1">{latestWeight.weight}<span className="text-zinc-500 text-sm font-normal ml-0.5">kg</span></p>
          ) : (
            <p className="text-zinc-600 text-xl font-bold mt-1">--</p>
          )}
        </Link>
        <div className="card text-center">
          <p className="section-label">Calories</p>
          <p className="text-2xl font-bold text-white mt-1">{cal}<span className="text-zinc-500 text-xs font-normal ml-0.5">/{targets.calories}</span></p>
          <div className="bar-bg mt-2">
            <div className="bar-fill bg-blue-500" style={{ width: `${calPct}%` }} />
          </div>
        </div>
        <div className="card text-center">
          <p className="section-label">Protein</p>
          <p className="text-2xl font-bold text-white mt-1">{pro}<span className="text-zinc-500 text-xs font-normal ml-0.5">g</span></p>
          <div className="bar-bg mt-2">
            <div className="bar-fill bg-violet-500" style={{ width: `${proPct}%` }} />
          </div>
        </div>
      </div>

      {/* Workout */}
      <div className="card mb-4">
        <div className="flex justify-between items-center mb-3">
          <p className="section-label">Workout</p>
          <Link href="/gym" className="text-emerald-400 text-xs font-semibold">+ Add</Link>
        </div>
        {todayW.length === 0 ? (
          <p className="text-zinc-600 text-sm">No exercises logged today</p>
        ) : (
          <div className="space-y-2.5">
            {todayW.map((w) => (
              <div key={w.id} className="flex justify-between text-sm">
                <span className="font-medium text-zinc-200">{w.exercise}</span>
                <span className="text-zinc-500">{w.sets}x{w.reps} · {w.weight}kg</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meals */}
      <div className="card mb-4">
        <div className="flex justify-between items-center mb-3">
          <p className="section-label">Meals</p>
          <Link href="/food" className="text-emerald-400 text-xs font-semibold">+ Add</Link>
        </div>
        {todayM.length === 0 ? (
          <p className="text-zinc-600 text-sm">No meals logged today</p>
        ) : (
          <div className="space-y-2.5">
            {todayM.map((m) => (
              <div key={m.id} className="flex justify-between text-sm">
                <span className="font-medium text-zinc-200">{m.meal}</span>
                <span className="text-zinc-500">{m.calories}cal · {m.protein}g</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Diary */}
      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <p className="section-label">Diary</p>
          <Link href="/diary" className="text-emerald-400 text-xs font-semibold">{todayDiary ? "Edit" : "Write"}</Link>
        </div>
        {todayDiary ? (
          <p className="text-sm text-zinc-400 line-clamp-3 leading-relaxed">{todayDiary.content}</p>
        ) : (
          <p className="text-zinc-600 text-sm">Nothing written today</p>
        )}
      </div>
    </div>
  );
}
