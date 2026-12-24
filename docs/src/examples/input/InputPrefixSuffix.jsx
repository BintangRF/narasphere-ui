import { Input } from "narasphere-ui";

export default function InputPrefixSuffix() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Input label="Website" prefix="https://" placeholder="example.com" />
      <Input label="Username" prefix="@" placeholder="johndoe" />
      <Input label="Weight" type="number" suffix="kg" placeholder="0" />
    </div>
  );
}
