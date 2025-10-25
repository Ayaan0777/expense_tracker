import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    amount: "",
    category: "",
    is_income: false,
    payment_type: "cash",
  });
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Redirect to login if no token
  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else {
      fetchExpenses();
    }
  }, []);

  // ✅ Fetch all expenses
  const fetchExpenses = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/expenses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpenses(res.data.expenses || []);
    } catch (err) {
      console.error("Failed to load expenses:", err);
      if (err.response?.status === 401) navigate("/login");
    }
  };

  // ✅ Add new expense
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/expenses", form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      setForm({ amount: "", category: "", is_income: false, payment_type: "cash" });
      fetchExpenses();
    } catch (err) {
      console.error("Add expense error:", err);
    }
  };

  // ✅ Delete expense
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/expenses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchExpenses();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-700">💸 Expense Tracker</h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white shadow-md p-4 rounded-2xl mb-6"
      >
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Amount"
            name="amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="text"
            placeholder="Category (Food, Travel...)"
            name="category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <select
            name="payment_type"
            value={form.payment_type}
            onChange={(e) => setForm({ ...form, payment_type: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
          </select>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={form.is_income}
              onChange={(e) =>
                setForm({ ...form, is_income: e.target.checked })
              }
            />
            <span>Income?</span>
          </label>
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white w-full py-2 mt-4 rounded"
        >
          Add Transaction
        </button>
      </form>

      <div className="bg-white shadow-md rounded-2xl p-4">
        <h2 className="text-xl font-semibold mb-3">Your Transactions</h2>
        {expenses.length === 0 ? (
          <p className="text-gray-500 text-center">No transactions yet.</p>
        ) : (
          <ul className="divide-y">
            {expenses.map((exp) => (
              <li key={exp.id} className="flex justify-between py-2">
                <span>
                  {exp.category} — ₹{exp.amount}{" "}
                  <span className="text-sm text-gray-500">
                    ({exp.payment_type})
                  </span>
                </span>
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="text-red-500 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
