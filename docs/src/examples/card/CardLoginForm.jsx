import { useState } from "react";
import { Button, Card, Input } from "narasphere-ui";

export default function CardLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setMessage(`Signed in as ${email}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      <Card
        title="Sign in"
        description="Enter your credentials to continue."
        footer={
          <Button type="submit" disabled={!email || !password}>
            Sign in
          </Button>
        }
      >
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {message && <p className="m-0 text-sm text-emerald-600">{message}</p>}
      </Card>
    </form>
  );
}
