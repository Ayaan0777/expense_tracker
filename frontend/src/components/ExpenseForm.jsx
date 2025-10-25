import { useState } from "react";
import API from "../api";

export default function ExpenseForm({ onAdd }) {
  const [form, setForm] = useState({ title: "", amount: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/expenses", form);
      onAdd(res.data);
      setForm({ title: "", amount: "" });
    } catch {
      alert("Error adding expense");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
      <input className="border p-2 rounded w-1/2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <input className="border p-2 rounded w-1/4" placeholder="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
      <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add</button>
    </form>
  );
}
