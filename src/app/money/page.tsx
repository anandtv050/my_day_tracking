"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { format } from "date-fns";

export default function MoneyPage() {
  const { money, addMoney, deleteMoney } = useStore();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"day" | "month">("day");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [form, setForm] = useState({ type: "in" as "in" | "out", amount: 0, from: "", note: "" });

  const dayEntries = money.filter((m) => m.date === date);
  const dayIn = dayEntries.filter((m) => m.type === "in").reduce((s, m) => s + m.amount, 0);
  const dayOut = dayEntries.filter((m) => m.type === "out").reduce((s, m) => s + m.amount, 0);

  const monthEntries = money.filter((m) => m.date.startsWith(month));
  const monthIn = monthEntries.filter((m) => m.type === "in").reduce((s, m) => s + m.amount, 0);
  const monthOut = monthEntries.filter((m) => m.type === "out").reduce((s, m) => s + m.amount, 0);

  const grouped: Record<string, typeof money> = {};
  monthEntries.forEach((m) => {
    if (!grouped[m.date]) grouped[m.date] = [];
    grouped[m.date].push(m);
  });
  const sortedDates = Object.keys(grouped).sort().reverse();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || !form.from) return;
    await addMoney({ ...form, date });
    setForm({ type: "in", amount: 0, from: "", note: "" });
    setOpen(false);
  };

  return (
    <div>
      <h1 className="text-[28px] font-bold text-white tracking-tight mb-6">Money</h1>

      {/* Toggle */}
      <div className="flex gap-1 mb-5 bg-zinc-800/60 p-1 rounded-xl">
        <button onClick={() => setView("day")} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${view === "day" ? "bg-zinc-700 text-white" : "text-zinc-500"}`}>Day</button>
        <button onClick={() => setView("month")} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${view === "month" ? "bg-zinc-700 text-white" : "text-zinc-500"}`}>Month</button>
      </div>

      {view === "day" ? (
        <>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-4 !w-auto" />

          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="card text-center">
              <p className="section-label">In</p>
              <p className="font-bold text-emerald-400 mt-1">+{dayIn}</p>
            </div>
            <div className="card text-center">
              <p className="section-label">Out</p>
              <p className="font-bold text-red-400 mt-1">-{dayOut}</p>
            </div>
            <div className="card text-center">
              <p className="section-label">Net</p>
              <p className={`font-bold mt-1 ${dayIn - dayOut >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {dayIn - dayOut >= 0 ? "+" : ""}{dayIn - dayOut}
              </p>
            </div>
          </div>

          <button onClick={() => setOpen(!open)} className="btn btn-green mb-4">
            {open ? "Cancel" : "+ Add Entry"}
          </button>

          {open && (
            <form onSubmit={submit} className="card mb-4 space-y-3">
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm({ ...form, type: "in" })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.type === "in" ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30" : "bg-zinc-800 text-zinc-500"}`}>
                  Money In
                </button>
                <button type="button" onClick={() => setForm({ ...form, type: "out" })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.type === "out" ? "bg-red-500/15 text-red-400 ring-1 ring-red-500/30" : "bg-zinc-800 text-zinc-500"}`}>
                  Money Out
                </button>
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Amount</label>
                <input type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} required />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">{form.type === "in" ? "From where?" : "Spent on?"}</label>
                <input placeholder={form.type === "in" ? "e.g. Salary, Freelance" : "e.g. Food, Rent"} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} required />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] font-medium">Note (optional)</label>
                <input placeholder="Any details..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-green">Save</button>
            </form>
          )}

          {dayEntries.length === 0 ? (
            <p className="text-zinc-600 text-center py-12 text-sm">No entries for this day</p>
          ) : (
            <div className="space-y-2">
              {dayEntries.map((m) => (
                <div key={m.id} className="card flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${m.type === "in" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                      {m.type === "in" ? "↓" : "↑"}
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-100 text-sm">{m.from}</p>
                      {m.note && <p className="text-zinc-500 text-xs">{m.note}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm ${m.type === "in" ? "text-emerald-400" : "text-red-400"}`}>
                      {m.type === "in" ? "+" : "-"}{m.amount}
                    </span>
                    <button onClick={() => deleteMoney(m.id)} className="text-zinc-600 text-base px-1 active:text-red-400">x</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="mb-4 !w-auto" />

          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="card text-center">
              <p className="section-label">Total In</p>
              <p className="font-bold text-emerald-400 mt-1">+{monthIn}</p>
            </div>
            <div className="card text-center">
              <p className="section-label">Total Out</p>
              <p className="font-bold text-red-400 mt-1">-{monthOut}</p>
            </div>
            <div className="card text-center">
              <p className="section-label">Balance</p>
              <p className={`font-bold mt-1 ${monthIn - monthOut >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {monthIn - monthOut >= 0 ? "+" : ""}{monthIn - monthOut}
              </p>
            </div>
          </div>

          {sortedDates.length === 0 ? (
            <p className="text-zinc-600 text-center py-12 text-sm">No entries this month</p>
          ) : (
            <div className="space-y-5">
              {sortedDates.map((d) => {
                const items = grouped[d];
                const dIn = items.filter((x) => x.type === "in").reduce((s, x) => s + x.amount, 0);
                const dOut = items.filter((x) => x.type === "out").reduce((s, x) => s + x.amount, 0);
                return (
                  <div key={d}>
                    <div className="flex justify-between items-center mb-2 px-1">
                      <p className="text-zinc-500 text-xs font-semibold">{d}</p>
                      <p className="text-xs">
                        <span className="text-emerald-400 font-medium">+{dIn}</span>
                        <span className="text-zinc-700 mx-1">/</span>
                        <span className="text-red-400 font-medium">-{dOut}</span>
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {items.map((m) => (
                        <div key={m.id} className="card flex justify-between items-center !py-3">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold ${m.type === "in" ? "text-emerald-400" : "text-red-400"}`}>
                              {m.type === "in" ? "↓" : "↑"}
                            </span>
                            <span className="text-sm text-zinc-300">{m.from}</span>
                          </div>
                          <span className={`text-sm font-semibold ${m.type === "in" ? "text-emerald-400" : "text-red-400"}`}>
                            {m.type === "in" ? "+" : "-"}{m.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
