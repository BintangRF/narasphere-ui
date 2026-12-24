import { Alert } from "narasphere-ui";

// color takes any CSS color: a hex, a name, hsl(), oklch(), var(--your-token).
// It replaces the color of the variant (icon, border and tint). The variant
// still picks the icon and how a screen reader announces it.
export default function AlertColors() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Alert color="#8b5cf6" title="New feature">
        Your own color: purple, with the info icon.
      </Alert>
      <Alert variant="success" color="teal" title="Deployed">
        A color name works too, and the success icon stays.
      </Alert>
      <Alert color="var(--ui-fg-muted)" icon={false} title="Note">
        A neutral alert: a gray from the theme, no icon.
      </Alert>
      <Alert className="[--ui-status:#db2777]" variant="warning" title="Sale">
        The same through a class, which can come from your own CSS.
      </Alert>
    </div>
  );
}
