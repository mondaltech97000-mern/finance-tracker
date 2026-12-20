"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const compactNumber = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const tickStyle = { className: "fill-muted-foreground", fontSize: 12 };

function ChartTooltip({ active, payload, label, formatValue }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[150px] rounded-xl border border-border bg-card px-3 py-2.5 shadow-xl">
      <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
        {label}
      </p>

      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 text-sm">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color || item.payload?.fill }}
          />
          <span className="text-muted-foreground">{item.name}</span>
          <span className="ml-auto pl-4 font-semibold tabular-nums text-foreground">
            {formatValue ? formatValue(item.value) : item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

// data   : [{ label: "Week 1", income: 100, expense: 40 }, ...]
// series : [{ key: "income", name: "Income", color: "#10b981" }, ...]
export default function FinanceBarChart({
  data = [],
  series = [],
  formatValue,
  height = 260,
  minWidth,
}) {
  return (
    <div className="overflow-x-auto">
      <div style={{ height, minWidth }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barGap={4}
          >
            <CartesianGrid
              vertical={false}
              stroke="rgba(148,163,184,0.25)"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={tickStyle}
              tickMargin={8}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tick={tickStyle}
              tickFormatter={(value) => compactNumber.format(value)}
            />

            <Tooltip
              cursor={{ fill: "rgba(148,163,184,0.12)" }}
              content={<ChartTooltip formatValue={formatValue} />}
            />

            {series.map((item) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.name}
                fill={item.color}
                radius={[8, 8, 0, 0]}
                maxBarSize={36}
                animationDuration={900}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}