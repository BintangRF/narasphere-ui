import { Input } from "narasphere-ui";

export default function InputLabelHint() {
  return (
    <div className="w-full max-w-sm">
      <Input
        label="Username"
        placeholder="johndoe"
        hint="This will be your public display name."
      />
    </div>
  );
}
