import { useState } from "react";
import { Input } from "narasphere-ui";

export default function InputControlled() {
  const [username, setUsername] = useState("");
  const tooShort = username.length > 0 && username.length < 3;

  return (
    <div className="w-full max-w-sm">
      <Input
        label="Username"
        placeholder="At least 3 characters"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        hint="Letters and numbers only."
        error={tooShort ? "Username must be at least 3 characters." : undefined}
      />
    </div>
  );
}
