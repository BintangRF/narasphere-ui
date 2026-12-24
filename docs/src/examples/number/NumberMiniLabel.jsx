import { NumberInput } from "narasphere-ui";

export default function NumberMiniLabel() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      {/* No labelAside: nothing extra is shown */}
      <NumberInput label="Rating" step={0.5} defaultValue={4.5} />
      {/* A short note about the format */}
      <NumberInput
        label="Weight (kg)"
        step={0.5}
        defaultValue={62.5}
        labelAside={'"." for decimals, "," for thousands'}
      />
      {/* Any text, in any language */}
      <NumberInput
        label="Berat (kg)"
        step={0.5}
        defaultValue={62.5}
        labelAside="Gunakan titik untuk desimal"
      />
    </div>
  );
}
