import { useState } from "react";
import { BarChart, SegmentedControl } from "narasphere-ui";

const series = [
  { key: "sales", name: "Sales" },
  { key: "cost", name: "Cost" },
  { key: "profit", name: "Profit" },
];

const data = [
  { label: "Q1", sales: 4200, cost: 3100, profit: 1100 },
  { label: "Q2", sales: 5100, cost: 3600, profit: 1500 },
  { label: "Q3", sales: 4700, cost: 3900, profit: 800 },
  { label: "Q4", sales: 6300, cost: 4200, profit: 2100 },
];

export default function BarChartSeries() {
  const [mode, setMode] = useState("grouped");
  const [direction, setDirection] = useState("vertical");
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          aria-label="Bars"
          value={mode}
          onChange={setMode}
          options={[
            { value: "grouped", label: "Side by side" },
            { value: "stacked", label: "Stacked" },
          ]}
        />
        <SegmentedControl
          aria-label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "vertical", label: "Columns" },
            { value: "horizontal", label: "Rows" },
          ]}
        />
      </div>
      <BarChart
        label="Results by quarter"
        data={data}
        series={series}
        stacked={mode === "stacked"}
        orientation={direction}
        showValues={direction === "horizontal"}
        formatValue={(v) => `$${v.toLocaleString("en")}`}
      />
    </div>
  );
}
