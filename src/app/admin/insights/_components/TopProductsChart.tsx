"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const COLORS = ["#6c3fc2", "#865add", "#a87eee", "#c4a6f7", "#dcc9fb"];

type ProductData = {
  name: string;
  totalQuantity: number;
  orderCount: number;
  totalRevenue: number;
};

export function TopProductsChart({ data }: { data: ProductData[] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[280px] text-sm text-slate-400">
        No product data available
      </div>
    );
  }

  // Shorten long product names
  const formatted = data.map((d) => ({
    ...d,
    shortName: d.name.length > 20 ? d.name.substring(0, 18) + "…" : d.name,
  }));

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formatted}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#f1f5f9"
          />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={{ stroke: "#e2e8f0" }}
          />
          <YAxis
            dataKey="shortName"
            type="category"
            width={130}
            tick={{ fontSize: 12, fill: "#475569" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(50, 176, 176, 0.06)" }}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)",
              fontSize: "13px",
            }}
            formatter={(value, name) => {
              if (name === "orderCount") return [Number(value ?? 0), "Orders"];
              return [Number(value ?? 0), String(name)];
            }}
          />
          <Bar
            dataKey="orderCount"
            radius={[0, 6, 6, 0]}
            barSize={32}
          >
            {formatted.map((_entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
