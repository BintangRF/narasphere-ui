import { Button, Tooltip } from "narasphere-ui";

export default function TooltipSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-8">
      {["top", "bottom", "left", "right"].map((side) => (
        <Tooltip key={side} content={`Opens on the ${side}`} side={side}>
          <Button variant="outline">{side}</Button>
        </Tooltip>
      ))}
    </div>
  );
}
