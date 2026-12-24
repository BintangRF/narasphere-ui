import { Progress } from "narasphere-ui";

export default function ProgressColors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={80} variant="success" label="Storage" showValue />
      <Progress value={55} variant="warning" label="Memory" showValue />
      <Progress value={92} variant="danger" label="Disk" showValue />
      <Progress value={40} color="#8b5cf6" aria-label="Custom color" />
    </div>
  );
}
