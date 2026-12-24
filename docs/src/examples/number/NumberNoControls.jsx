import { NumberInput } from "narasphere-ui";

export default function NumberNoControls() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput label="Age" showControls={false} placeholder="e.g. 28" />
    </div>
  );
}
