import React, { useState } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

export default function AuthPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLogin, setIsLogin] = useState(true); // toggle between login/signup

  // ✅ Handle input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Handle login or signup submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isLogin) {
        // ----- LOGIN -----
        const res = await axios.post(`${API_BASE}/login`, new URLSearchParams({
          username: form.username,
          password: form.password,
        }));
        localStorage.setItem("token", res.data.access_token);
        alert("✅ Login successful!");
        window.location.href = "/";
      } else {
        // ----- SIGNUP -----
        if (form.password !== form.confirmPassword) {
          alert("⚠️ Passwords do not match!");
          return;
        }

        await axios.post(`${API_BASE}/signup`, new URLSearchParams({
          username: form.username,
          email: form.email,
          password: form.password,
        }));
        alert("✅ Account created successfully!");
        setIsLogin(true);
      }
    } catch (err) {
      alert("❌ " + (err.response?.data?.detail || "Something went wrong"));
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-white to-green-100">
      <div className="flex flex-col md:flex-row items-start justify-center gap-8 p-6">
        {/* LOGIN BOX */}
        <div className="bg-gray-100 shadow-lg rounded-xl p-8 w-80 text-center">
          <h2 className="text-2xl font-semibold mb-6 text-gray-700">LOGIN</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full mb-3 p-2 border rounded-md focus:outline-blue-400"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full mb-4 p-2 border rounded-md focus:outline-blue-400"
            />
            <button
              type="submit"
              onClick={() => setIsLogin(true)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md font-semibold"
            >
              LOGIN
            </button>
          </form>
        </div>

        {/* SIGNUP BOX */}
        <div className="bg-gray-100 shadow-lg rounded-xl p-8 w-80 text-center">
          <h2 className="text-2xl font-semibold mb-6 text-gray-700">SIGN UP</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full mb-3 p-2 border rounded-md focus:outline-green-400"
            />
            <input
              type="email"
              name="email"
              placeholder="E-mail"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full mb-3 p-2 border rounded-md focus:outline-green-400"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full mb-3 p-2 border rounded-md focus:outline-green-400"
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              className="w-full mb-4 p-2 border rounded-md focus:outline-green-400"
            />
            <button
              type="submit"
              onClick={() => setIsLogin(false)}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-md font-semibold"
            >
              CREATE ACCOUNT
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
