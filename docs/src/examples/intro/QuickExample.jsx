import { Button, Card, Input } from "narasphere-ui";

export default function QuickExample() {
  return (
    <Card
      title="Create account"
      description="Get started in less than a minute."
      footer={<Button>Sign up</Button>}
      className="w-full max-w-sm"
    >
      <Input label="Email" type="email" placeholder="you@example.com" />
    </Card>
  );
}
