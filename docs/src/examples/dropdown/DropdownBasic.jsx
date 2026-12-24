import { useState } from "react";
import { SelectDropdown } from "narasphere-ui";

const Dot = ({ color }) => (
  <span className="size-2.5 rounded-full" style={{ background: color }} />
);

const statuses = [
  {
    value: "todo",
    label: "To do",
    description: "Not started yet",
    icon: <Dot color="#94a3b8" />,
  },
  {
    value: "progress",
    label: "In progress",
    description: "Someone is working on it",
    icon: <Dot color="#3b82f6" />,
  },
  {
    value: "review",
    label: "In review",
    description: "Waiting for approval",
    icon: <Dot color="#f59e0b" />,
  },
  {
    value: "done",
    label: "Done",
    description: "Completed",
    icon: <Dot color="#10b981" />,
  },
  {
    value: "archived",
    label: "Archived",
    icon: <Dot color="#cbd5e1" />,
    disabled: true,
  },
];

export default function DropdownBasic() {
  const [status, setStatus] = useState("progress");

  return (
    <div className="w-full max-w-sm">
      <SelectDropdown
        label="Status"
        options={statuses}
        value={status}
        onChange={setStatus}
      />
    </div>
  );
}
