"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { format } from "date-fns";

export default function DiaryPage() {
  const { diary, addDiary, updateDiary, deleteDiary } = useStore();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [text, setText] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const todayEntry = diary.find((d) => d.date === date);
  const allEntries = diary.slice().reverse();

  const save = async () => {
    if (!text.trim()) return;
    if (editId) {
      await updateDiary(editId, text);
      setEditId(null);
    } else {
      await addDiary({ date, content: text });
    }
    setText("");
  };

  const startEdit = (id: string, content: string, d: string) => {
    setEditId(id);
    setText(content);
    setDate(d);
  };

  const cancel = () => {
    setEditId(null);
    setText("");
  };

  return (
    <div>
      <h1 className="text-[28px] font-bold text-white tracking-tight mb-6">Diary</h1>

      {/* Write area */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="!w-auto !p-2 !text-sm" />
          {editId && (
            <button onClick={cancel} className="text-zinc-500 text-xs font-medium">Cancel edit</button>
          )}
        </div>

        <textarea
          placeholder="Write about your day... how was the workout? how are you feeling? anything on your mind..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mb-3"
          rows={5}
        />

        <button onClick={save} className="btn btn-green">
          {editId ? "Update" : todayEntry && !editId ? "Add Another Entry" : "Save"}
        </button>
      </div>

      {/* All entries */}
      {allEntries.length === 0 ? (
        <p className="text-zinc-600 text-center py-12 text-sm">Your diary is empty. Start writing!</p>
      ) : (
        <div className="space-y-3">
          {allEntries.map((d) => (
            <div key={d.id} className="card">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <p className="text-zinc-300 text-sm font-semibold">{d.date}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => startEdit(d.id, d.content, d.date)} className="text-zinc-500 text-xs font-medium">edit</button>
                  <button onClick={() => deleteDiary(d.id)} className="text-zinc-500 text-xs font-medium active:text-red-400">delete</button>
                </div>
              </div>
              <p className="text-zinc-400 text-sm whitespace-pre-wrap leading-relaxed">{d.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
