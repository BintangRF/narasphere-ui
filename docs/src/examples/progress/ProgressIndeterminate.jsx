import { Progress } from "narasphere-ui";

// No value: the bar slides back and forth (it stands still with reduced motion).
export default function ProgressIndeterminate() {
  return (
    <div className="w-full max-w-sm">
      <Progress label="Preparing your export" />
    </div>
  );
}
