import { RadioGroup } from "narasphere-ui";

export default function RadioHorizontal() {
  return (
    <RadioGroup
      label="Gender"
      orientation="horizontal"
      options={[
        { value: "male", label: "Male" },
        { value: "female", label: "Female" },
      ]}
    />
  );
}
