import { Checkbox } from "narasphere-ui";

export default function CheckboxDescription() {
  return (
    <div className="w-full max-w-sm">
      <Checkbox
        label="Marketing emails"
        description="Receive news about products, features and offers."
        defaultChecked
      />
    </div>
  );
}
