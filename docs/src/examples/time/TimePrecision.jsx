import { useState } from "react";
import { TimePicker } from "narasphere-ui";

export default function TimePrecision() {
  const [exact, setExact] = useState("14:32:07");

  return (
    <div className="grid w-full max-w-xs gap-4">
      <TimePicker label="Hour only" precision="hour" hourStep={2} />
      <TimePicker
        label="Exact to the second"
        precision="second"
        minuteStep={1}
        secondStep={1}
        value={exact}
        onChange={setExact}
        hint={`Value: ${JSON.stringify(exact)}`}
      />
    </div>
  );
}
