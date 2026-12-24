import { ThemeToggle } from "narasphere-ui";

export default function ThemeToggleSegmented() {
  return (
    <div className="grid justify-items-center gap-4">
      <ThemeToggle variant="segmented" />
      <ThemeToggle variant="segmented" showLabels={false} />
    </div>
  );
}
