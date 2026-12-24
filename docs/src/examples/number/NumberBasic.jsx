import { NumberInput } from "narasphere-ui";

export default function NumberBasic() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        label="Quantity"
        defaultValue={1}
        min={1}
        max={10}
        hint="Between 1 and 10"
      />
    </div>
  );
}
