import { useState } from "react";
import { TimePicker } from "narasphere-ui";

export default function TimeBasic() {
  const [time, setTime] = useState("09:30");

  return (
    <div className="grid w-full max-w-xs gap-2">
      <TimePicker label="Meeting time" value={time} onChange={setTime} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(time)}
      </p>
    </div>
  );
}
