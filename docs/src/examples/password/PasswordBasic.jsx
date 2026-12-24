import { PasswordInput } from "narasphere-ui";

export default function PasswordBasic() {
  return (
    <div className="w-full max-w-sm">
      <PasswordInput
        label="Password"
        placeholder="••••••••"
        hint="Click the eye icon to show the password."
      />
    </div>
  );
}
