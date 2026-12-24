import { Checkbox } from "narasphere-ui";

export default function CheckboxBasic() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Remember me" defaultChecked />
      <Checkbox label="Send me a copy" />
      <Checkbox label="Disabled" disabled />
    </div>
  );
}
