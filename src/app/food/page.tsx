"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { format } from "date-fns";

export default function FoodPage() {
  const { meals, addMeal, deleteMeal, targets, setTargets } = useStore();
  const [open, setOpen] = useState(false);
  const [showTargets, setShowTargets] = useState(false);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [form, setForm] = useState({ meal: "", calories: 0, protein: 0 });
  const [tForm, setTForm] = useState(targets);

  const filtered = meals.filter((m) => m.date === date);
  const cal = filtered.reduce((s, m) => s + m.calories, 0);
  const pro = filtered.reduce((s, m) => s + m.protein, 0);
  const calPct = Math.min(100, Math.round((cal / targets.calories) * 100));
  const proPct = Math.min(100, Math.round((pro / targets.protein) * 100));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.meal) return;
    await addMeal({ ...form, date });
    setForm({ meal: "", calories: 0, protein: 0 });
  };

  const saveTargets = async () => {
    await setTargets(tForm);
    setShowTargets(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[28px] font-bold text-white tracking-tight">Food</h1>
        <button onClick={() => setShowTargets(!showTargets)} className="text-zinc-500 text-xs font-medium bg-zinc-800 px-3 py-1.5 rounded-full">
          {showTargets ? "Close" : "Set Targets"}
        </button>
      </div>

      {showTargets && (
        <div className="card mb-5 space-y-3">
          <p className="text-sm font-bold text-white">Daily Targets</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-500 text-[11px] font-medium">Calories</label>
              <input type="number" value={tForm.calories} onChange={(e) => setTForm({ ...tForm, calories: +e.target.value })} />
            </div>
            <div>
              <label className="text-zinc-500 text-[11px] font-medium">Protein (g)</label>
              <input type="number" value={tForm.protein} onChange={(e) => setTForm({ ...tForm, protein: +e.target.value })} />
            </div>
          </div>
          <button onClick={saveTargets} className="btn btn-green">Save Targets</button>
        </div>
      )}

      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-4 !w-auto" />

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="card">
          <div className="flex justify-between text-sm mb-2">
            <span className="section-label">Calories</span>
            <span className={`font-semibold text-xs ${cal >= targets.calories ? "text-emerald-400" : "text-zinc-400"}`}>{cal}/{targets.calories}</span>
          </div>
          <div className="bar-bg">
            <div className="bar-fill bg-blue-500" style={{ width: `${calPct}%` }} />
          </div>
        </div>
        <div className="card">
          <div className="flex justify-between text-sm mb-2">
            <span className="section-label">Protein</span>
            <span className={`font-semibold text-xs ${pro >= targets.protein ? "text-emerald-400" : "text-zinc-400"}`}>{pro}g/{targets.protein}g</span>
          </div>
          <div className="bar-bg">
            <div className="bar-fill bg-violet-500" style={{ width: `${proPct}%` }} />
          </div>
        </div>
      </div>

      <button onClick={() => setOpen(!open)} className="btn btn-green mb-4">
        {open ? "Cancel" : "+ Add Meal"}
      </button>

      {open && (
        <form onSubmit={submit} className="card mb-4 space-y-3">
          <input placeholder="What did you eat?" value={form.meal} onChange={(e) => setForm({ ...form, meal: e.target.value })} autoFocus required />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-500 text-[11px] font-medium">Calories</label>
              <input type="number" min={0} value={form.calories} onChange={(e) => setForm({ ...form, calories: +e.target.value })} />
            </div>
            <div>
              <label className="text-zinc-500 text-[11px] font-medium">Protein (g)</label>
              <input type="number" min={0} value={form.protein} onChange={(e) => setForm({ ...form, protein: +e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-green">Save</button>
        </form>
      )}

      {filtered.length === 0 ? (
        <p className="text-zinc-600 text-center py-12 text-sm">No meals logged for this day</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((m) => (
            <div key={m.id} className="card flex justify-between items-center">
              <div>
                <p className="font-semibold text-zinc-100">{m.meal}</p>
                <p className="text-zinc-500 text-xs mt-0.5">{m.calories} cal · {m.protein}g protein</p>
              </div>
              <button onClick={() => deleteMeal(m.id)} className="text-zinc-600 text-xl px-2 active:text-red-400">x</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
