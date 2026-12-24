import { useState } from "react";
import { DateRangePicker } from "narasphere-ui";

export default function DateRangeBasic() {
  const [range, setRange] = useState(null);
  const nights =
    range?.from && range?.to
      ? Math.round((range.to - range.from) / 86400000)
      : 0;

  return (
    <div className="grid w-full max-w-sm gap-2">
      <DateRangePicker
        label="Stay"
        placeholder="Check-in – Check-out"
        min={new Date()}
        value={range}
        onChange={setRange}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        {nights ? `${nights} night(s)` : "Pick check-in and check-out dates"}
      </p>
    </div>
  );
}
