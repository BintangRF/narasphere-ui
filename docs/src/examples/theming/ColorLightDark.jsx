import { Badge, Button, Checkbox, Input, Slider } from "narasphere-ui";

// light-dark(light color, dark color): the first value is used in light mode,
// the second in dark mode. Hover, soft and text colors follow.
const brand = "light-dark(#284062, #8aa8dd)";

export default function ColorLightDark() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      <Badge color={brand}>Beta</Badge>
      <Button color={brand}>Save</Button>
      <Input color={brand} placeholder="Click to focus" />
      <Checkbox color={brand} label="Remember me" defaultChecked />
      <Slider color={brand} defaultValue={60} />
    </div>
  );
}
