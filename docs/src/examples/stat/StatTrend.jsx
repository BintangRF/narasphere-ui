import { Stat } from "narasphere-ui";

// A falling churn rate is good news, so the down arrow is green.
export default function StatTrend() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Stat
        label="Churn rate"
        value="2.1%"
        change="-0.4%"
        trendTone="success"
        hint="vs last month"
      />
      <Stat label="Uptime" value="99.98%" change="No change" trend="flat" />
    </div>
  );
}
