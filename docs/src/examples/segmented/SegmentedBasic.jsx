import { useState } from "react";
import { SegmentedControl } from "narasphere-ui";

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export default function SegmentedBasic() {
  const [value, setValue] = useState("week");

  return (
    <SegmentedControl
      label="Show"
      options={options}
      value={value}
      onChange={setValue}
    />
  );
}
