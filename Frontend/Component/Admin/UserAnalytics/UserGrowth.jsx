"use client";

import { useSelector } from "react-redux";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const UserGrowth = () => {
  const { UserGrowth, loading } = useSelector(
    (state) => state.UserAnalyticsSlice,
  );

  const chartData = Array.isArray(UserGrowth) ? UserGrowth : [];

  return (
    <div className="w-full rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">User Growth</h2>

        <p className="mt-1 text-sm text-slate-500">
          Track your user growth and activity over time.
        </p>
      </div>

      {/* Chart */}
      <div className="h-[350px] w-full">
        {loading ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="text-sm text-slate-500">Loading user growth...</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
                allowDecimals={false}
              />

              <Tooltip />

              <Legend
                verticalAlign="top"
                align="right"
                height={36}
                iconType="line"
                wrapperStyle={{
                  fontSize: "13px",
                }}
              />

              {/* New Users */}
              <Line
                type="monotone"
                dataKey="New_User"
                name="New Users"
                stroke="#315c50"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                animationDuration={800}
              />

              {/* Active Users */}
              <Line
                type="monotone"
                dataKey="Active_User"
                name="Active Users"
                stroke="#78977b"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                animationDuration={800}
              />

              {/* Total Users */}
              <Line
                type="monotone"
                dataKey="Total_User"
                name="Total Users"
                stroke="#a6b9a4"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default UserGrowth;
