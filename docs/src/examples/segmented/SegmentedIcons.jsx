import { useState } from "react";
import { SegmentedControl } from "narasphere-ui";

const icon = (path) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);

const options = [
  {
    value: "list",
    label: "List",
    icon: icon("M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"),
  },
  {
    value: "grid",
    label: "Grid",
    icon: icon("M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"),
  },
  { value: "map", label: "Map", disabled: true },
];

export default function SegmentedIcons() {
  const [value, setValue] = useState("list");

  return (
    <div className="w-full max-w-sm">
      <SegmentedControl
        label="Layout"
        hint="Map is not available yet."
        options={options}
        value={value}
        onChange={setValue}
        className="w-full"
      />
    </div>
  );
}
