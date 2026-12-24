import { CheckboxGroup } from "narasphere-ui";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({
  value: d,
  label: d,
}));

export default function CheckboxGroupHorizontal() {
  return (
    <CheckboxGroup
      label="Working days"
      orientation="horizontal"
      options={days}
      defaultValue={["Mon", "Tue", "Wed", "Thu", "Fri"]}
    />
  );
}
