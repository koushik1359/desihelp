import React, { useState } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell, Tooltip, Legend, XAxis, YAxis, CartesianGrid,
} from "recharts";
import "./styles/Reports.css";

const Reports = () => {
  const [showBar, setShowBar] = useState(true);
  const [showPie, setShowPie] = useState(true);

  const barData = [
    { name: "Completed", value: 45 },
    { name: "In Progress", value: 28 },
    { name: "Pending", value: 15 },
    { name: "Not Started", value: 10 },
  ];

  const pieData = [
    { name: "Roommate Posts", value: 40 },
    { name: "Marketplace Posts", value: 25 },
    { name: "Users Joined", value: 35 },
  ];

  return (
    <div className="reports-container">
      <h2 className="reports-title">Reports & Insights</h2>
      <p className="reports-subtext">Analyze user activity, posts, and platform growth visually</p>

      {/* Filter Section */}
      <div className="reports-filters">
        <div>
          <label>Start Date</label>
          <input type="date" />
        </div>
        <div>
          <label>End Date</label>
          <input type="date" />
        </div>
        <button className="apply-btn">Apply</button>
      </div>

      {/* Summary Cards */}
      <div className="report-cards">
        <div className="report-card">
          <h3>New Users</h3>
          <p>123</p>
        </div>

        <div className="report-card">
          <h3>Active Ads</h3>
          <p>57</p>
        </div>

        <div className="report-card">
          <h3>Roommate Posts</h3>
          <p>89</p>
        </div>

        <div className="report-card">
          <h3>Marketplace Posts</h3>
          <p>42</p>
        </div>
      </div>

      {/* Chart Toggles */}
      <div className="chart-toggle">
        <button onClick={() => setShowBar(!showBar)}>
          {showBar ? "Hide Bar Chart" : "Show Bar Chart"}
        </button>

        <button onClick={() => setShowPie(!showPie)}>
          {showPie ? "Hide Pie Chart" : "Show Pie Chart"}
        </button>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        {showBar && (
          <div className="chart-box">
            <h3>Task Progress Overview</h3>
            <BarChart width={500} height={300} data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#ff6f00" />
            </BarChart>
          </div>
        )}
  
        {showPie && (
          <div className="chart-box">
            <h3>Platform Activity Distribution</h3>
            <PieChart width={400} height={300}>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={["#FF6700", "#00C49F", "#FFBB28"][i]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
