import { Input } from "narasphere-ui";

// wrapperClassName is the whole field (label, box and hint).
// className is the box you see.
export default function WhichClass() {
  return (
    <div className="flex w-full flex-col gap-5">
      <Input
        label="wrapperClassName"
        hint="The whole field is narrower, the label and the hint follow."
        placeholder="max-w-xs"
        wrapperClassName="max-w-xs"
      />
      <Input
        label="className"
        hint="Only the box changes: taller, a thicker border, bigger text."
        placeholder="h-14 border-2 text-lg"
        className="h-14 border-2 text-lg"
      />
    </div>
  );
}
