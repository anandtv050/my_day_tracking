export interface Workout {
  id: string;
  date: string;
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
  notes: string;
}

export interface Meal {
  id: string;
  date: string;
  meal: string;
  calories: number;
  protein: number;
}

export interface Plan {
  id: string;
  month: string;
  type: string;
  goal: string;
  details: string;
}

export interface DiaryEntry {
  id: string;
  date: string;
  content: string;
}

export interface MoneyEntry {
  id: string;
  date: string;
  type: "in" | "out";
  amount: number;
  from: string;
  note: string;
}

export interface BodyWeight {
  id: string;
  date: string;
  weight: number;
  note: string;
}
