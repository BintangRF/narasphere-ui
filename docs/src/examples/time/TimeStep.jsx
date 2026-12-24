import { TimePicker } from "narasphere-ui";

export default function TimeStep() {
  return (
    <div className="w-full max-w-xs">
      <TimePicker label="Reservation" minuteStep={15} hint="15-minute slots" />
    </div>
  );
}
