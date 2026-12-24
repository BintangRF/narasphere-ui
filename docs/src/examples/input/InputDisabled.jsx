import { Input } from "narasphere-ui";

export default function InputDisabled() {
  return (
    <div className="w-full max-w-sm">
      <Input label="Account ID" value="ACC-20491" disabled readOnly />
    </div>
  );
}
