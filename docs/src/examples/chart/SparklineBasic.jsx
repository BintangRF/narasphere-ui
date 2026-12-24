import { Sparkline, Stat } from "narasphere-ui";

const revenue = [12, 14, 13, 18, 17, 22, 21, 27, 26, 31, 30, 38];

export default function SparklineBasic() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Stat
        label="Revenue"
        value="$38,000"
        change="+26%"
        hint="vs last year"
        chart={
          <Sparkline data={revenue} type="area" label="Revenue by month" />
        }
      />
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-center gap-3">
          <span className="w-12 text-(--ui-fg-muted)">Line</span>
          <Sparkline data={revenue} />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-12 text-(--ui-fg-muted)">Area</span>
          <Sparkline data={revenue} type="area" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-12 text-(--ui-fg-muted)">Bars</span>
          <Sparkline data={revenue} type="bar" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-12 text-(--ui-fg-muted)">Gap</span>
          <Sparkline data={[3, 5, null, 4, 8, 6]} endDot={false} />
        </div>
      </div>
    </div>
  );
}
