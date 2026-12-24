import { DatePicker } from "narasphere-ui";

export default function DatePickerYearRange() {
  return (
    <div className="w-full max-w-xs">
      <DatePicker
        label="Event date"
        yearRange={[2020, 2035]}
        hint="The year dropdown lists 2020 to 2035"
      />
    </div>
  );
}
