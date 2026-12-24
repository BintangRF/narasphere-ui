import { Badge } from "narasphere-ui";

// color sets --ui-status for this badge. Check that the text still reads on the tint.
export default function BadgeColor() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge color="#8b5cf6">Violet</Badge>
      <Badge color="teal" appearance="outline">
        Teal
      </Badge>
      <Badge color="#db2777" appearance="solid">
        Pink
      </Badge>
    </div>
  );
}
