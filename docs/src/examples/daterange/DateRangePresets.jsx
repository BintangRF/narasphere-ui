import { useState } from "react";
import { DateRangePicker, dateRangePresets } from "narasphere-ui";

// dateRangePresets is the ready-made list. Add your own to it, such as a
// fiscal quarter, or write the whole list yourself.
const presets = [
  ...dateRangePresets,
  {
    label: "Year to date",
    range: (today) => ({
      from: new Date(today.getFullYear(), 0, 1),
      to: today,
    }),
  },
];

export default function DateRangePresets() {
  const [range, setRange] = useState(null);

  return (
    <div className="w-full max-w-sm">
      <DateRangePicker
        label="Report period"
        presets={presets}
        value={range}
        onChange={setRange}
      />
    </div>
  );
}
