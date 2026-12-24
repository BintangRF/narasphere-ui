import { useState } from "react";
import { TimePicker } from "narasphere-ui";

export default function Time12h() {
  const [time, setTime] = useState("14:30");

  return (
    <div className="grid w-full max-w-xs gap-2">
      <TimePicker label="Opening time" hour12 value={time} onChange={setTime} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(time)}
      </p>
    </div>
  );
}
