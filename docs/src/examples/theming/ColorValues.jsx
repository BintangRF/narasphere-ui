import { Button } from "narasphere-ui";

// Any CSS color works: a name, hex, rgb(), hsl(), oklch()...
const values = [
  "teal",
  "tomato",
  "#7c3aed",
  "rgb(13 148 136)",
  "hsl(262 83% 58%)",
  "oklch(0.7 0.19 45)",
];

export default function ColorValues() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {values.map((color) => (
        <div key={color} className="grid gap-2">
          <Button color={color}>Save</Button>
          <code className="text-center text-xs text-(--ui-fg-muted)">
            {color}
          </code>
        </div>
      ))}
    </div>
  );
}
