import { DonutChart } from "narasphere-ui";

const channels = [
  { label: "Direct", value: 420 },
  { label: "Marketplace", value: 310 },
  { label: "Distributors", value: 180 },
  { label: "Partners", value: 90 },
];

export default function DonutChartBasic() {
  return (
    <DonutChart label="Orders by channel" data={channels}>
      <span className="text-2xl font-semibold text-(--ui-fg)">1,000</span>
      <span className="text-xs text-(--ui-fg-muted)">orders</span>
    </DonutChart>
  );
}
