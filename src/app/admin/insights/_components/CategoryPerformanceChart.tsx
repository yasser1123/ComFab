"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#32b0b0", "#6c3fc2", "#e97451", "#f59e0b", "#22c55e", "#8b5cf6", "#ec4899"];

type CategoryData = {
  name: string;
  nameAr: string;
  orderCount: number;
  totalRevenue: number;
};

export function CategoryPerformanceChart({ data }: { data: CategoryData[] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[280px] text-sm text-slate-400">
        No category data available
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={100}
            paddingAngle={3}
            dataKey="totalRevenue"
            nameKey="name"
            label={({ name, percent }: { name?: string; percent?: number }) =>
              `${(name || "").length > 12 ? (name || "").substring(0, 10) + "…" : name || ""} ${((percent || 0) * 100).toFixed(0)}%`
            }
            labelLine={{ strokeWidth: 1, stroke: "#94a3b8" }}
          >
            {data.map((_entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                strokeWidth={0}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)",
              fontSize: "13px",
            }}
            formatter={(value) => [
              `${Number(value ?? 0).toLocaleString()} EGP`,
              "Revenue",
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
