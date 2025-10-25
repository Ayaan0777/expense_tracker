import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert("⚠️ Passwords do not match!");
      return;
    }

    try {
      await axios.post(
        `${API_BASE}/signup`,
        new URLSearchParams({
          username: form.username,
          email: form.email,
          password: form.password,
        })
      );
      alert("✅ Account created successfully!");
      navigate("/login");
    } catch (err) {
      alert("❌ Signup failed: " + (err.response?.data?.detail || "Unknown error"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-700 relative overflow-hidden">
      {/* Colorful Background Blurs */}
      <div className="absolute w-[500px] h-[500px] bg-pink-500 rounded-full blur-3xl opacity-40 top-[-100px] left-[-100px]" />
      <div className="absolute w-[400px] h-[400px] bg-blue-400 rounded-full blur-3xl opacity-40 bottom-[-120px] right-[-100px]" />

      {/* 3D Glass Card */}
      <div className="relative w-full max-w-md bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.2)] transform transition duration-500 hover:scale-[1.03] hover:shadow-[0_10px_40px_rgba(0,0,0,0.4)] p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2 drop-shadow-lg">🚀</div>
          <h2 className="text-3xl font-extrabold text-white drop-shadow-lg">
            Create Account
          </h2>
          <p className="text-white/80 text-sm mt-2">Join and track your expenses</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-md bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-cyan-400 outline-none"
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-md bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-cyan-400 outline-none"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-md bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-cyan-400 outline-none"
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-md bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-cyan-400 outline-none"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-md bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 text-white font-bold tracking-wide shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
          >
            SIGN UP
          </button>

          <p className="text-center text-white/90 mt-4 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-yellow-300 hover:underline font-semibold">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
