import { create } from "zustand";
import { Workout, Meal, Plan, DiaryEntry, MoneyEntry, BodyWeight } from "@/lib/types";
import { fetchSheetData, appendToSheet, deleteSheetRow, updateSheetRow } from "@/lib/googleSheets";

// Google Sheets may return dates as Date objects or strings like "Mon Mar 10 2026..."
// Normalize to yyyy-MM-dd format
function normalizeDate(val: unknown): string {
  if (!val) return "";
  const s = String(val);
  // Already yyyy-MM-dd
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Try parsing as date
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }
  return s;
}

interface State {
  workouts: Workout[];
  meals: Meal[];
  plans: Plan[];
  diary: DiaryEntry[];
  money: MoneyEntry[];
  bodyWeights: BodyWeight[];
  targets: { calories: number; protein: number };
  isSyncing: boolean;

  sync: () => Promise<void>;
  setTargets: (t: { calories: number; protein: number }) => Promise<void>;

  addWorkout: (w: Omit<Workout, "id">) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;

  addMeal: (m: Omit<Meal, "id">) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;

  addPlan: (p: Omit<Plan, "id">) => Promise<void>;
  deletePlan: (id: string) => Promise<void>;

  addDiary: (d: Omit<DiaryEntry, "id">) => Promise<void>;
  updateDiary: (id: string, content: string) => Promise<void>;
  deleteDiary: (id: string) => Promise<void>;

  addMoney: (m: Omit<MoneyEntry, "id">) => Promise<void>;
  deleteMoney: (id: string) => Promise<void>;

  addBodyWeight: (b: Omit<BodyWeight, "id">) => Promise<void>;
  deleteBodyWeight: (id: string) => Promise<void>;
}

export const useStore = create<State>((set, get) => ({
  workouts: [],
  meals: [],
  plans: [],
  diary: [],
  money: [],
  bodyWeights: [],
  targets: { calories: 2500, protein: 150 },
  isSyncing: false,

  sync: async () => {
    set({ isSyncing: true });
    try {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const [wR, mR, pR, dR, moR, bwR, sR] = await Promise.all([
        fetchSheetData("Workouts"),
        fetchSheetData("Meals"),
        fetchSheetData("Plans"),
        fetchSheetData("Diary"),
        fetchSheetData("Money"),
        fetchSheetData("BodyWeight"),
        fetchSheetData("Settings"),
      ]);

      // Row index as ID (i+2: row 1 = header, data starts row 2)
      const workouts: Workout[] = wR.map((r: any, i: number) => ({
        id: String(i + 2),
        date: normalizeDate(r.Date),
        exercise: String(r.Exercise || ""),
        sets: Number(r.Sets) || 0,
        reps: Number(r.Reps) || 0,
        weight: Number(r.Weight) || 0,
        notes: String(r.Notes || ""),
      }));

      const meals: Meal[] = mR.map((r: any, i: number) => ({
        id: String(i + 2),
        date: normalizeDate(r.Date),
        meal: String(r.Meal || ""),
        calories: Number(r.Calories) || 0,
        protein: Number(r.Protein) || 0,
      }));

      const plans: Plan[] = pR.map((r: any, i: number) => ({
        id: String(i + 2),
        month: String(r.Month || ""),
        type: String(r.Type || ""),
        goal: String(r.Goal || ""),
        details: String(r.Details || ""),
      }));

      const diary: DiaryEntry[] = dR.map((r: any, i: number) => ({
        id: String(i + 2),
        date: normalizeDate(r.Date),
        content: String(r.Content || ""),
      }));

      const money: MoneyEntry[] = moR.map((r: any, i: number) => ({
        id: String(i + 2),
        date: normalizeDate(r.Date),
        type: String(r.Type || "out") as "in" | "out",
        amount: Number(r.Amount) || 0,
        from: String(r.From || ""),
        note: String(r.Note || ""),
      }));

      const bodyWeights: BodyWeight[] = bwR.map((r: any, i: number) => ({
        id: String(i + 2),
        date: normalizeDate(r.Date),
        weight: Number(r.Weight) || 0,
        note: String(r.Note || ""),
      }));

      // Load targets from Settings sheet
      let targets = { calories: 2500, protein: 150 };
      if (sR.length > 0) {
        const row = sR[0] as any;
        targets = {
          calories: Number(row.Calories) || 2500,
          protein: Number(row.Protein) || 150,
        };
      }
      /* eslint-enable @typescript-eslint/no-explicit-any */

      set({ workouts, meals, plans, diary, money, bodyWeights, targets });
    } catch (e) {
      console.error("Sync error:", e);
    } finally {
      set({ isSyncing: false });
    }
  },

  setTargets: async (t) => {
    set({ targets: t });
    // Settings sheet row 2 (first data row)
    await updateSheetRow("Settings", 2, [t.calories, t.protein]);
  },

  addWorkout: async (w) => {
    await appendToSheet("Workouts", [w.date, w.exercise, w.sets, w.reps, w.weight, w.notes]);
    get().sync();
  },
  deleteWorkout: async (id) => {
    await deleteSheetRow("Workouts", Number(id));
    get().sync();
  },

  addMeal: async (m) => {
    await appendToSheet("Meals", [m.date, m.meal, m.calories, m.protein]);
    get().sync();
  },
  deleteMeal: async (id) => {
    await deleteSheetRow("Meals", Number(id));
    get().sync();
  },

  addPlan: async (p) => {
    await appendToSheet("Plans", [p.month, p.type, p.goal, p.details]);
    get().sync();
  },
  deletePlan: async (id) => {
    await deleteSheetRow("Plans", Number(id));
    get().sync();
  },

  addDiary: async (d) => {
    await appendToSheet("Diary", [d.date, d.content]);
    get().sync();
  },
  updateDiary: async (id, content) => {
    const entry = get().diary.find((x) => x.id === id);
    if (!entry) return;
    await updateSheetRow("Diary", Number(id), [entry.date, content]);
    get().sync();
  },
  deleteDiary: async (id) => {
    await deleteSheetRow("Diary", Number(id));
    get().sync();
  },

  addMoney: async (m) => {
    await appendToSheet("Money", [m.date, m.type, m.amount, m.from, m.note]);
    get().sync();
  },
  deleteMoney: async (id) => {
    await deleteSheetRow("Money", Number(id));
    get().sync();
  },

  addBodyWeight: async (b) => {
    await appendToSheet("BodyWeight", [b.date, b.weight, b.note]);
    get().sync();
  },
  deleteBodyWeight: async (id) => {
    await deleteSheetRow("BodyWeight", Number(id));
    get().sync();
  },
}));
