import { BarChart } from "narasphere-ui";

const sales = [
  { label: "Jan", value: 1200 },
  { label: "Feb", value: 1900 },
  { label: "Mar", value: 1500 },
  { label: "Apr", value: 2300 },
  { label: "May", value: 2100 },
  { label: "Jun", value: 2800 },
];

export default function BarChartBasic() {
  return (
    <BarChart
      label="Sales by month"
      data={sales}
      target={2000}
      targetLabel="Target"
      wrapperClassName="w-full"
    />
  );
}
