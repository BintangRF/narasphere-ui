import { Badge } from "narasphere-ui";

const variants = ["neutral", "primary", "success", "warning", "danger"];

export default function BadgeAppearances() {
  return (
    <div className="flex flex-col gap-3">
      {["soft", "solid", "outline"].map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          {variants.map((variant) => (
            <Badge key={variant} variant={variant} appearance={appearance}>
              {variant}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  );
}
