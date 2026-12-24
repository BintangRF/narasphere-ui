import { Badge, Button, Checkbox, Input, Slider, Switch } from "narasphere-ui";

// The color prop works on every component. Hover and text colors follow.
export default function ColorPerComponent() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-3">
      {[undefined, "#0f766e", "#e11d48"].map((color) => (
        <div key={color ?? "default"} className="grid content-start gap-3">
          <Badge color={color} variant={color ? undefined : "primary"}>
            {color ?? "Default"}
          </Badge>
          <Input color={color} placeholder="Click to focus" />
          <Button color={color}>Save</Button>
          <Checkbox color={color} label="Remember me" defaultChecked />
          <Switch color={color} label="Notifications" defaultChecked />
          <Slider color={color} defaultValue={60} />
        </div>
      ))}
    </div>
  );
}
