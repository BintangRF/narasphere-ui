import { DatePicker } from "narasphere-ui";

const today = new Date();
const inThreeMonths = new Date(
  today.getFullYear(),
  today.getMonth() + 3,
  today.getDate(),
);
const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;

export default function DatePickerConstraints() {
  return (
    <div className="w-full max-w-xs">
      <DatePicker
        label="Appointment"
        min={today}
        max={inThreeMonths}
        isDateDisabled={isWeekend}
        hint="Weekdays only, within the next 3 months"
      />
    </div>
  );
}
