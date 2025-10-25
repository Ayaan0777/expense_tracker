import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

export default function Home() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    set_income: 0,
    total_income: 0,
    total_expense: 0,
    balance: 0,
  });
  const [form, setForm] = useState({
    amount: "",
    category: "",
    is_income: false,
    payment_type: "cash",
    photo: null,
  });
  const [showForm, setShowForm] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [income, setIncome] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // ✅ Fetch user info
  const fetchUser = async () => {
    try {
      const res = await axios.get(`${API_BASE}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setIncome(res.data.income || "");
    } catch (err) {
      console.error("User fetch error:", err);
    }
  };

  // ✅ Fetch expenses + summary
  const fetchExpenses = async () => {
    try {
      const res = await axios.get(`${API_BASE}/expenses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExpenses(res.data.expenses || []);
      setSummary(res.data.summary || {});
    } catch (err) {
      console.error("Expenses fetch error:", err);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchExpenses();
  }, []);

  // ✅ Add expense
  const handleAddExpense = async (e) => {
    e.preventDefault();

    if (!form.amount || !form.category) {
      alert("⚠️ Please fill all fields.");
      return;
    }

    const formData = new FormData();
    formData.append("amount", parseFloat(form.amount));
    formData.append("category", form.category.trim());
    formData.append("is_income", form.is_income ? "true" : "false");
    formData.append("payment_type", form.payment_type);
    if (form.photo) formData.append("photo", form.photo);

    try {
      const res = await axios.post(`${API_BASE}/expenses`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.status === 200 || res.status === 201) {
        alert("✅ Expense added successfully!");
        setForm({
          amount: "",
          category: "",
          is_income: false,
          payment_type: "cash",
          photo: null,
        });
        setShowForm(false);
        fetchExpenses();
      } else {
        alert("❌ Failed to add expense.");
      }
    } catch (err) {
      console.error("Expense Add Error:", err);
      alert("❌ Failed to add expense. Please try again.");
    }
  };

  // ✅ Delete expense
  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await axios.delete(`${API_BASE}/expenses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Update monthly income
  const handleIncomeUpdate = async () => {
    try {
      const res = await fetch(`${API_BASE}/update_income`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ income: parseFloat(income) || 0 }),
      });

      if (res.ok) {
        await fetchUser();
        await fetchExpenses();
      } else {
        console.error("Failed to update income");
      }
    } catch (err) {
      console.error("Error updating income:", err);
    }
    setShowIncomeModal(false);
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-blue-50 to-pink-100 text-gray-800 flex flex-col items-center py-8 font-sans">
      <div className="w-full max-w-5xl bg-white shadow-lg rounded-2xl p-6 border border-gray-200">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-green-700">💸 Expense Tracker</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowIncomeModal(true)}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
            >
              {income ? "Update Income" : "Set Income"}
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700"
            >
              ➕ Add Expense
            </button>
            <button
              onClick={() => navigate("/analytics")}
              className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700"
            >
              📊 View Analytics
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>

        <hr className="border-gray-300 my-3" />
        <p className="text-lg mb-4 font-medium text-gray-700">
          Welcome, {user ? user.username : "User"} 👋
        </p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <h3 className="text-sm text-gray-600">💰 Monthly Income</h3>
            <p className="text-2xl font-bold text-green-700">₹{summary.set_income}</p>
          </div>
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <h3 className="text-sm text-gray-600">💸 Total Spent</h3>
            <p className="text-2xl font-bold text-red-600">₹{summary.total_expense}</p>
          </div>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
            <h3 className="text-sm text-gray-600">🪙 Remaining Balance</h3>
            <p className="text-2xl font-bold text-blue-700">₹{summary.balance}</p>
          </div>
        </div>

        {/* 🧾 Transaction History */}
        <h2 className="text-2xl font-semibold mb-4 flex items-center">🧾 Transaction History</h2>
        {expenses.length === 0 ? (
          <p className="text-gray-500 text-center">No expenses added yet.</p>
        ) : (
          <div className="space-y-4">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-gray-50 border border-gray-200 rounded-xl shadow-sm p-4 flex justify-between items-center hover:shadow-md transition"
              >
                <div className="flex-1 pr-4">
                  <h3 className="text-lg font-semibold capitalize">
                    {exp.category}{" "}
                    <span
                      className={`text-sm ${
                        exp.is_income ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      ({exp.is_income ? "Income" : "Expense"})
                    </span>
                  </h3>
                  <p className="text-gray-700 text-sm mt-1">
                    💰 ₹{exp.amount.toFixed(2)} —{" "}
                    <span className="italic">{exp.payment_type}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    📅 {new Date(exp.date).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  {exp.photo_url ? (
                    <img
                      src={`${API_BASE}${exp.photo_url}`}
                      alt="Expense"
                      className="w-[100px] h-[100px] object-cover rounded-md border border-gray-300"
                    />
                  ) : (
                    <div className="w-[100px] h-[100px] flex items-center justify-center border border-dashed border-gray-300 text-gray-400 text-xs rounded-md">
                      No Image
                    </div>
                  )}
                  <button
                    onClick={() => deleteExpense(exp.id)}
                    className="text-xs text-red-500 mt-2 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 💰 Income Modal */}
      {showIncomeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-96">
            <h2 className="text-xl font-bold mb-4 text-center text-gray-700">
              Set / Update Monthly Income 💵
            </h2>
            <input
              type="number"
              placeholder="Enter your monthly income"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowIncomeModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleIncomeUpdate}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ➕ Add Expense Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-96 relative">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-2 right-3 text-gray-500 hover:text-red-600 text-lg font-bold"
            >
              ✖
            </button>

            <h2 className="text-xl font-bold mb-4 text-center text-gray-700">
              Add New Expense / Income
            </h2>

            <form onSubmit={handleAddExpense}>
              <input
                type="number"
                placeholder="Amount (₹)"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
                className="w-full p-2 border border-gray-300 rounded-lg mb-3"
              />
              <input
                type="text"
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
                className="w-full p-2 border border-gray-300 rounded-lg mb-3"
              />
              <select
                value={form.payment_type}
                onChange={(e) => setForm({ ...form, payment_type: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg mb-3"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
              </select>
              <label className="flex items-center space-x-2 mb-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_income}
                  onChange={(e) => setForm({ ...form, is_income: e.target.checked })}
                />
                <span>Mark as Income</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, photo: e.target.files[0] })}
                className="w-full text-sm mb-4"
              />

              <div className="flex justify-end space-x-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
