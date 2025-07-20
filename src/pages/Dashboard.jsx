import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  CheckCircle,
  IndianRupee,
  AlertTriangle,
  CalendarClock,
  Construction,
} from "lucide-react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const BASE_URL = "https://www.test.scorpionlogistics.qa/api";

const Dashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/dashboard_stats.php`)
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.data);
        }
      })
      .catch((err) => {
        console.error("Dashboard Error", err);
      });
  }, []);

  if (!stats) return <div className="p-4">Loading dashboard...</div>;

  // Pie Chart Data
  const attendancePie = {
    labels: ["Present", "Absent"],
    datasets: [
      {
        data: [
          stats.present_today,
          stats.total_labours - stats.present_today,
        ],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderWidth: 1,
      },
    ],
  };

  const salaryPie = {
    labels: ["Paid Salary", "Advance Paid"],
    datasets: [
      {
        data: [stats.monthly_salary, stats.advance_paid_month],
        backgroundColor: ["#3b82f6", "#facc15"],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-4">
      {/* Small Stat Cards */}
      <Card icon={<Users />} title="Total Labours" value={stats.total_labours} />
      <Card icon={<CheckCircle />} title="Present Today" value={stats.present_today} />
      <Card icon={<IndianRupee />} title="Today's Wage" value={`₹${stats.todays_wage}`} />
      <Card icon={<IndianRupee />} title="Monthly Salary" value={`₹${stats.monthly_salary}`} />
      <Card icon={<IndianRupee />} title="Advance Paid" value={`₹${stats.advance_paid_month}`} />
      <Card
        icon={<AlertTriangle />}
        title="Pending Advances"
        value={`${stats.pending_advances.count} (₹${stats.pending_advances.amount})`}
      />
      <Card icon={<CalendarClock />} title="Upcoming Dues" value={`₹${stats.upcoming_dues}`} />
      <Card
        icon={<AlertTriangle />}
        title="Alerts"
        value={`Missing: ${stats.alerts.missing_attendance}, Contract: ${stats.alerts.contract_expiry}, Advance: ${stats.alerts.advance_pending}`}
      />

      {/* Graphs */}
      <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold text-gray-700 mb-2 text-sm">Today's Attendance</h3>
          <Pie data={attendancePie} />
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold text-gray-700 mb-2 text-sm">Salary vs Advance</h3>
          <Pie data={salaryPie} />
        </div>
      </div>

      {/* Category-wise Summary */}
      <div className="bg-white rounded-lg shadow p-4 col-span-full">
        <h2 className="text-lg font-bold text-gray-700 mb-2 flex items-center gap-2">
          <Construction className="w-5 h-5 text-blue-500" /> Category-wise Summary
        </h2>
        <div className="divide-y divide-gray-200">
          {stats.grouped_summary.map((item, index) => (
            <div key={index} className="py-2 flex justify-between text-sm">
              <span className="text-gray-600">
                {item.category} - Present: {item.present_count}
              </span>
              <span className="text-blue-700 font-semibold">₹{item.total_wage}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Smaller Card
const Card = ({ icon, title, value }) => (
  <div className="bg-white rounded-md shadow p-3 flex items-center gap-3">
    <div className="p-2 rounded-full bg-blue-100 text-blue-600">{icon}</div>
    <div>
      <p className="text-xs text-gray-500">{title}</p>
      <h3 className="text-lg font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);

export default Dashboard;
