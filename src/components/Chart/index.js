import SparklineBase from "./Sparkline";
import BarChartBase from "./BarChart";
import DonutChartBase from "./DonutChart";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

export const Sparkline = /* @__PURE__ */ withErrorBoundary(
  SparklineBase,
  "Sparkline",
);
export const BarChart = /* @__PURE__ */ withErrorBoundary(
  BarChartBase,
  "BarChart",
);
export const DonutChart = /* @__PURE__ */ withErrorBoundary(
  DonutChartBase,
  "DonutChart",
);
