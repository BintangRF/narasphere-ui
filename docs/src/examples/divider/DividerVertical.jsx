import { Divider } from "narasphere-ui";

// A vertical divider is as tall as its row.
export default function DividerVertical() {
  return (
    <div className="flex items-center gap-4 text-sm text-(--ui-fg)">
      <span>Overview</span>
      <Divider orientation="vertical" />
      <span>Activity</span>
      <Divider orientation="vertical" />
      <span>Settings</span>
    </div>
  );
}
