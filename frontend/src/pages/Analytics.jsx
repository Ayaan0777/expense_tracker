import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useNavigate } from "react-router-dom";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const API_BASE = "http://127.0.0.1:8000";

export default function Analytics() {
  const [analysis, setAnalysis] = useState(null);
  const [trendData, setTrendData] = useState(null);
  const [pieData, setPieData] = useState(null);
  const [trendFilter, setTrendFilter] = useState("monthly");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // ✅ Fetch Monthly Analysis
  const fetchAnalysis = async () => {
    try {
      const res = await axios.get(`${API_BASE}/analyze`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { year, month },
      });
      setAnalysis(res.data);
    } catch (err) {
      console.error("Error fetching analysis:", err);
    }
  };

  // ✅ Fetch Expense Trend
  const fetchTrend = async () => {
    try {
      const res = await axios.get(`${API_BASE}/analyze_trend`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { period: trendFilter },
      });
      setTrendData(res.data);
    } catch (err) {
      console.error("Error fetching trend:", err);
    }
  };

  // ✅ Fetch Income vs Expense
  const fetchPie = async () => {
    try {
      const res = await axios.get(`${API_BASE}/analyze_pie`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { year, month },
      });
      setPieData(res.data);
    } catch (err) {
      console.error("Error fetching pie data:", err);
    }
  };

  useEffect(() => {
    fetchAnalysis();
    fetchTrend();
    fetchPie();
  }, [trendFilter, year, month]);

  // ✅ Bar Chart (Dynamic colors for income/expense)
  const barData =
  analysis && analysis.summary && analysis.summary.length > 0
    ? {
        labels: analysis.summary.map((item) => item.category),
        datasets: [
          {
            label: "Amount (₹)",
            data: analysis.summary.map((item) => item.amount),
            backgroundColor: analysis.summary.map((item) =>
              item.is_income ? "rgba(74, 222, 128, 0.6)" : "rgba(59, 130, 246, 0.6)"
            ),
            borderColor: analysis.summary.map((item) =>
              item.is_income ? "rgba(34, 197, 94, 1)" : "rgba(37, 99, 235, 1)"
            ),
            borderWidth: 1,
          },
        ],
      }
    : null;


  const trendChartData =
    trendData && trendData.length > 0
      ? {
          labels: trendData.map((t) => t.period),
          datasets: [
            {
              label: "Expenses (₹)",
              data: trendData.map((t) => t.expense),
              borderColor: "rgba(255,99,132,1)",
              backgroundColor: "rgba(255,99,132,0.2)",
              tension: 0.4,
            },
          ],
        }
      : null;

  const pieChartData =
    pieData && (pieData.income > 0 || pieData.expense > 0)
      ? {
          labels: ["Income", "Expense"],
          datasets: [
            {
              data: [pieData.income, pieData.expense],
              backgroundColor: ["#4ade80", "#3b82f6"],
            },
          ],
        }
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-100 to-pink-100 text-gray-800 flex flex-col items-center py-10 font-sans">
      <div className="w-full max-w-6xl bg-white/70 backdrop-blur-md shadow-2xl rounded-2xl p-8 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-indigo-700">
            📊 Expense Analytics Dashboard
          </h1>
          <button
            onClick={() => navigate("/home")}
            className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
          >
            ⬅ Back to Home
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 justify-center mb-8">
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="border border-gray-300 p-2 rounded-lg w-24 text-center"
            placeholder="Year"
          />
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="border border-gray-300 p-2 rounded-lg"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(0, m - 1).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
          <div className="flex gap-3">
            {["weekly", "monthly", "yearly"].map((filter) => (
              <button
                key={filter}
                onClick={() => setTrendFilter(filter)}
                className={`px-4 py-2 rounded-lg font-semibold ${
                  trendFilter === filter
                    ? "bg-purple-600 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* --- Monthly Category Analysis --- */}
        <div className="flex flex-col items-center mb-12">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">
            📅 Monthly Category Analysis
          </h2>
          <div className="w-1/2 bg-white p-4 rounded-lg shadow-lg">
            {barData ? (
              <Bar data={barData} />
            ) : (
              <p className="text-center text-gray-500 italic py-10">
                No data available for this month.
              </p>
            )}
          </div>
        </div>

        {/* --- Expense Trend --- */}
        <div className="flex flex-col items-center mb-12">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">
            📈 Expense Trend ({trendFilter})
          </h2>
          <div className="w-1/2 bg-white p-4 rounded-lg shadow-lg">
            {trendChartData ? (
              <Line data={trendChartData} />
            ) : (
              <p className="text-center text-gray-500 italic py-10">
                No trend data available.
              </p>
            )}
          </div>
        </div>

        {/* --- Income vs Expense --- */}
        <div className="flex flex-col items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">
            💰 Income vs Expense
          </h2>
          <div className="w-1/2 bg-white p-4 rounded-lg shadow-lg">
            {pieChartData ? (
              <Pie data={pieChartData} />
            ) : (
              <p className="text-center text-gray-500 italic py-10">
                No data available for this month.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
