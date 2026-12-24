import { Input } from "narasphere-ui";

export default function InputTypes() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Input label="Email" type="email" placeholder="you@example.com" />
      <Input label="Password" type="password" placeholder="••••••••" />
      <Input label="Quantity" type="number" min={1} defaultValue={1} />
      <Input label="Date" type="date" />
    </div>
  );
}
