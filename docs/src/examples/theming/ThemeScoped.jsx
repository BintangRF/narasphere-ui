import { Button, Input } from "narasphere-ui";

// CSS variables cascade, so you can re-theme a single section by setting them
// on any wrapper element. data-ui-color makes the hover, soft and text colors
// follow --ui-primary on that wrapper.
const tealTheme = {
  "--ui-primary": "#0f766e",
};

export default function ThemeScoped() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <div className="grid gap-3">
        <p className="m-0 text-xs font-semibold uppercase text-(--ui-fg-muted)">
          Default
        </p>
        <Input placeholder="Default input" />
        <Button>Default button</Button>
      </div>
      <div className="grid gap-3" data-ui-color style={tealTheme}>
        <p className="m-0 text-xs font-semibold uppercase text-(--ui-fg-muted)">
          Custom theme
        </p>
        <Input placeholder="Themed input" />
        <Button>Themed button</Button>
      </div>
    </div>
  );
}
