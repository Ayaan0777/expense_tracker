import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post(`${API_BASE}/login`, new URLSearchParams(form));
      localStorage.setItem("token", res.data.access_token);
      navigate("/home");
    } catch (err) {
      setError("Invalid username or password. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50 font-sans">
      {/* Glassmorphic Card */}
      <div className="flex w-full max-w-4xl shadow-2xl rounded-3xl overflow-hidden bg-white/70 backdrop-blur-lg border border-pink-100">

        {/* Left Panel */}
        <div className="w-1/2 bg-gradient-to-br from-pink-300 via-rose-300 to-amber-200 flex flex-col justify-center items-center text-white p-10">
          <div className="text-6xl mb-4">💸</div>
          <h2 className="text-3xl font-extrabold mb-2 text-white drop-shadow-md">
            Welcome to Expense Tracker
          </h2>
          <p className="text-white/90 text-center text-sm max-w-sm leading-relaxed">
            Track your expenses, visualize savings, and take control of your financial journey.
          </p>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 bg-white/90 p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Sign In</h2>
          <p className="text-gray-500 mb-6">Welcome back! Please enter your details.</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Username
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter your username"
                required
                className="w-full px-4 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-300 outline-none bg-pink-50/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-300 outline-none bg-pink-50/50"
              />
            </div>

            {error && (
              <p className="text-red-500 bg-red-50 p-2 rounded text-sm text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-pink-400 hover:bg-pink-500 text-white font-semibold py-2 rounded-lg transition-all shadow-md"
            >
              Sign In
            </button>

            <p className="text-center text-sm text-gray-600 mt-4">
              Don’t have an account?{" "}
              <Link
                to="/signup"
                className="text-pink-500 font-semibold hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
