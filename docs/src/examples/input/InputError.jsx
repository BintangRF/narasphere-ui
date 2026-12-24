import { Input } from "narasphere-ui";

export default function InputError() {
  return (
    <div className="w-full max-w-sm">
      <Input
        label="Email"
        type="email"
        defaultValue="not-an-email"
        error="Please enter a valid email address."
      />
    </div>
  );
}
