import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaWallet, FaChartPie, FaBell, FaUsers } from "react-icons/fa";

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FaWallet className="text-pink-400 text-4xl mb-3" />,
      title: "Smart Expense Logging",
      desc: "Easily add and categorize expenses in seconds.",
      info: "Quickly log your expenses, categorize them under essentials, travel, or entertainment for better clarity.",
      direction: "left",
    },
    {
      icon: <FaChartPie className="text-pink-400 text-4xl mb-3" />,
      title: "Visual Reports",
      desc: "Understand your spending with beautiful visual charts.",
      info: "View clean pie charts and graphs to monitor where your money goes each month.",
      direction: "right",
    },
    {
      icon: <FaBell className="text-pink-400 text-4xl mb-3" />,
      title: "Budget Alerts",
      desc: "Stay notified when close to your spending limits.",
      info: "Get gentle alerts when you approach or exceed your set budget goals.",
      direction: "left",
    },
    {
      icon: <FaUsers className="text-pink-400 text-4xl mb-3" />,
      title: "Community Insights",
      desc: "Join and share smart money-saving tips.",
      info: "Connect with others and learn creative ways to save and manage finances better.",
      direction: "right",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50 flex flex-col text-gray-800 font-sans">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-4 bg-white/70 backdrop-blur-md shadow-md sticky top-0 z-50">
        <h1 className="text-2xl font-extrabold text-pink-600">💸 Expense Tracker</h1>
        <div className="flex gap-6 items-center">
          <button
            onClick={() => navigate("/login")}
            className="text-gray-700 hover:text-pink-600 font-medium"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/login")}
            className="bg-pink-400 hover:bg-pink-500 text-white px-5 py-2 rounded-full shadow-md transition-all"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-6">
        <h2 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
          Manage Your Finances with Confidence
        </h2>
        <p className="max-w-2xl text-lg text-gray-600 mb-8">
          Track expenses, visualize savings, and take control of your financial journey — all in one friendly, elegant platform.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="bg-pink-400 hover:bg-pink-500 text-white px-8 py-3 rounded-full text-lg shadow-lg transition-all"
        >
          Start Tracking Now
        </button>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-cream">
        <h3 className="text-3xl font-bold text-center mb-12 text-pink-600">
          Key Features
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 px-10">
          {features.map((feature, i) => (
            <AnimatedFeatureCard key={i} {...feature} />
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-10 text-center bg-gradient-to-br from-rose-50 to-pink-100">
        <h3 className="text-3xl font-bold text-gray-800 mb-6">
          About Expense Tracker
        </h3>
        <p className="max-w-3xl mx-auto text-gray-600 text-lg leading-relaxed">
          Expense Tracker helps you organize and visualize your daily finances with ease. 
          Our goal is to make managing money delightful, stress-free, and smart — 
          all while keeping the design warm and welcoming.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-white text-gray-600 py-6 text-center shadow-inner">
        <p className="text-sm">
          © {new Date().getFullYear()} Expense Tracker. All rights reserved.
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Built with ❤️ using React & Tailwind CSS
        </p>
      </footer>
    </div>
  );
}

function AnimatedFeatureCard({ icon, title, desc, info, direction }) {
  const [showInfo, setShowInfo] = useState(false);

  const variants = {
    hidden: { opacity: 0, x: direction === "left" ? -100 : 100 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      className="p-6 rounded-2xl shadow-lg bg-white text-center border border-pink-100 hover:shadow-pink-200 transition-all cursor-pointer"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={variants}
      transition={{ duration: 0.7 }}
      onClick={() => setShowInfo(!showInfo)}
    >
      <div className="flex flex-col items-center">
        {icon}
        <h4 className="text-xl font-semibold mb-2 text-pink-600">{title}</h4>
        <p className="text-gray-600 text-sm mb-2">{desc}</p>

        {showInfo && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-pink-50 p-3 mt-3 rounded-lg text-sm text-gray-700 border border-pink-100"
          >
            {info}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
