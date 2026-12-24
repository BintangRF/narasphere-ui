import { Timeline } from "narasphere-ui";

const items = [
  { title: "Build started", time: "2 min ago", variant: "info" },
  {
    title: "Tests passed",
    time: "1 min ago",
    description: "87 of 87.",
    variant: "success",
  },
  {
    title: "Deploy needs approval",
    time: "now",
    description: "Waiting for a reviewer.",
    variant: "warning",
  },
  { title: "Release", time: "next", variant: "neutral" },
];

export default function TimelineStatus() {
  return (
    <div className="w-full max-w-md">
      <Timeline items={items} />
    </div>
  );
}
