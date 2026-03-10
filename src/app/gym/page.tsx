"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { format } from "date-fns";

const PLAN_TYPES = ["Push Pull Legs", "Single Muscle Per Day", "Upper Lower", "Full Body", "Bro Split", "Custom"];

export default function GymPage() {
  const { workouts, addWorkout, deleteWorkout, plans, addPlan, deletePlan, bodyWeights, addBodyWeight, deleteBodyWeight } = useStore();
  const [open, setOpen] = useState(false);
  const [showPlan, setShowPlan] = useState(false);
  const [showBW, setShowBW] = useState(false);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [form, setForm] = useState({ exercise: "", sets: 3, reps: 10, weight: 0, notes: "" });
  const [planForm, setPlanForm] = useState({
    month: format(new Date(), "MMMM yyyy"),
    type: "Push Pull Legs",
    goal: "",
    details: "",
  });
  const [bwForm, setBwForm] = useState({ weight: 0, note: "" });

  const currentPlan = plans.length > 0 ? plans[plans.length - 1] : null;
  const filtered = workouts.filter((w) => w.date === date);
  const volume = filtered.reduce((s, w) => s + w.sets * w.reps * w.weight, 0);
  const latestWeight = bodyWeights.length > 0 ? bodyWeights[bodyWeights.length - 1] : null;

  const submitExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.exercise) return;
    await addWorkout({ ...form, date });
    setForm({ exercise: "", sets: 3, reps: 10, weight: 0, notes: "" });
  };

  const submitPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.goal) return;
    await addPlan(planForm);
    setPlanForm({ month: format(new Date(), "MMMM yyyy"), type: "Push Pull Legs", goal: "", details: "" });
    setShowPlan(false);
  };

  const submitBW = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bwForm.weight) return;
    await addBodyWeight({ date: format(new Date(), "yyyy-MM-dd"), ...bwForm });
    setBwForm({ weight: 0, note: "" });
    setShowBW(false);
  };

  return (
    <div>
      <h1 className="text-[28px] font-bold text-white tracking-tight mb-6">Gym</h1>

      {/* Body Weight */}
      <div className="card mb-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="section-label">Body Weight</p>
            {latestWeight ? (
              <p className="font-bold text-xl text-white mt-1">{latestWeight.weight} kg <span className="text-zinc-500 text-xs font-normal">{latestWeight.date}</span></p>
            ) : (
              <p className="text-zinc-500 text-sm mt-1">No weight logged yet</p>
            )}
          </div>
          <button onClick={() => setShowBW(!showBW)} className="text-emerald-400 text-xs font-semibold">
            {showBW ? "Cancel" : "+ Log"}
          </button>
        </div>
        {showBW && (
          <form onSubmit={submitBW} className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Weight (kg)</label>
                <input type="number" min={0} step={0.1} value={bwForm.weight} onChange={(e) => setBwForm({ ...bwForm, weight: +e.target.value })} required />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Note (optional)</label>
                <input placeholder="e.g. morning" value={bwForm.note} onChange={(e) => setBwForm({ ...bwForm, note: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-green">Save Weight</button>
          </form>
        )}
        {bodyWeights.length > 0 && !showBW && (
          <details className="mt-3">
            <summary className="text-zinc-500 text-xs cursor-pointer font-medium">History ({bodyWeights.length})</summary>
            <div className="space-y-2 mt-3">
              {bodyWeights.slice().reverse().slice(0, 10).map((b) => (
                <div key={b.id} className="flex justify-between items-center text-sm bg-zinc-800/50 rounded-lg px-3 py-2">
                  <span className="text-zinc-500 text-xs">{b.date}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-200">{b.weight}kg</span>
                    {b.note && <span className="text-zinc-500 text-xs">{b.note}</span>}
                    <button onClick={() => deleteBodyWeight(b.id)} className="text-zinc-600 text-base px-1 active:text-red-400">x</button>
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>

      {/* Current Plan */}
      <div className="card mb-4">
        <div className="flex justify-between items-center">
          <p className="section-label">Current Plan</p>
          <button onClick={() => setShowPlan(!showPlan)} className="text-emerald-400 text-xs font-semibold">
            {showPlan ? "Cancel" : currentPlan ? "Change" : "Set Plan"}
          </button>
        </div>
        {currentPlan ? (
          <div className="mt-2">
            <p className="font-bold text-lg text-white">{currentPlan.type}</p>
            <p className="text-emerald-400 text-sm font-medium">{currentPlan.goal}</p>
            {currentPlan.details && <p className="text-zinc-500 text-xs mt-1">{currentPlan.details}</p>}
            <p className="text-zinc-600 text-[10px] mt-1">{currentPlan.month}</p>
          </div>
        ) : (
          <p className="text-zinc-500 text-sm mt-2">No plan set yet</p>
        )}
      </div>

      {/* Plan Form */}
      {showPlan && (
        <form onSubmit={submitPlan} className="card mb-4 space-y-3">
          <p className="text-sm font-bold text-white">New Plan</p>
          <input value={planForm.month} onChange={(e) => setPlanForm({ ...planForm, month: e.target.value })} placeholder="Month" />
          <select value={planForm.type} onChange={(e) => setPlanForm({ ...planForm, type: e.target.value })}>
            {PLAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input placeholder="Goal (e.g. Gain 5kg, Bench 100kg)" value={planForm.goal} onChange={(e) => setPlanForm({ ...planForm, goal: e.target.value })} required />
          <textarea placeholder={"Details (optional)\ne.g. Mon: Chest/Tri, Tue: Back/Bi..."} value={planForm.details} onChange={(e) => setPlanForm({ ...planForm, details: e.target.value })} rows={3} />
          <button type="submit" className="btn btn-green">Save Plan</button>
        </form>
      )}

      {/* Past Plans */}
      {!showPlan && plans.length > 1 && (
        <details className="mb-5">
          <summary className="text-zinc-500 text-xs cursor-pointer font-medium mb-2">Past Plans ({plans.length - 1})</summary>
          <div className="space-y-2">
            {plans.slice(0, -1).reverse().map((p) => (
              <div key={p.id} className="card flex justify-between items-center !py-3">
                <div>
                  <p className="text-sm font-semibold text-zinc-200">{p.type}</p>
                  <p className="text-zinc-500 text-xs">{p.month} · {p.goal}</p>
                </div>
                <button onClick={() => deletePlan(p.id)} className="text-zinc-600 text-base px-1 active:text-red-400">x</button>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Workout Section */}
      <div className="border-t border-zinc-800 pt-5 mt-2">
        <div className="flex items-center gap-3 mb-4">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="!w-auto" />
          {filtered.length > 0 && (
            <div className="flex-1 text-right">
              <span className="text-zinc-500 text-xs">{filtered.length} exercises</span>
              <span className="text-emerald-400 font-bold text-sm ml-2">{volume.toLocaleString()} kg</span>
            </div>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="btn btn-green mb-4">
          {open ? "Cancel" : "+ Add Exercise"}
        </button>

        {open && (
          <form onSubmit={submitExercise} className="card mb-4 space-y-3">
            <input placeholder="Exercise (e.g. Bench Press)" value={form.exercise} onChange={(e) => setForm({ ...form, exercise: e.target.value })} autoFocus required />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Sets</label>
                <input type="number" min={1} value={form.sets} onChange={(e) => setForm({ ...form, sets: +e.target.value })} />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Reps</label>
                <input type="number" min={1} value={form.reps} onChange={(e) => setForm({ ...form, reps: +e.target.value })} />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Kg</label>
                <input type="number" min={0} value={form.weight} onChange={(e) => setForm({ ...form, weight: +e.target.value })} />
              </div>
            </div>
            <input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <button type="submit" className="btn btn-green">Save</button>
          </form>
        )}

        {filtered.length === 0 ? (
          <p className="text-zinc-600 text-center py-12 text-sm">No exercises for this day</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((w) => (
              <div key={w.id} className="card flex justify-between items-center">
                <div>
                  <p className="font-semibold text-zinc-100">{w.exercise}</p>
                  <p className="text-zinc-500 text-sm">{w.sets}x{w.reps} · {w.weight}kg</p>
                  {w.notes && <p className="text-zinc-600 text-xs mt-1">{w.notes}</p>}
                </div>
                <button onClick={() => deleteWorkout(w.id)} className="text-zinc-600 text-xl px-2 active:text-red-400">x</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
