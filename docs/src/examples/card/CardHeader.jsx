import { Card } from "narasphere-ui";

export default function CardHeader() {
  return (
    <Card
      title="Monthly revenue"
      description="January – March 2026"
      className="w-full max-w-sm"
    >
      <p className="m-0 text-3xl font-bold text-(--ui-fg)">$48,250</p>
      <p className="m-0 text-sm text-emerald-600">+12.5% from last quarter</p>
    </Card>
  );
}
