import { useState } from "react";
import { DatePicker } from "narasphere-ui";

export default function DatePickerBasic() {
  const [date, setDate] = useState(null);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <DatePicker label="Due date" value={date} onChange={setDate} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {date ? date.toDateString() : "null"}
      </p>
    </div>
  );
}
