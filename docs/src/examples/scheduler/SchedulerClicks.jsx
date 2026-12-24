import { useState } from "react";
import { Scheduler } from "narasphere-ui";
import { events } from "./events";

export default function SchedulerClicks() {
  const [picked, setPicked] = useState("Nothing clicked yet.");
  return (
    <div className="flex w-full flex-col gap-3">
      <Scheduler
        events={events}
        label="Click log"
        maxEventsPerDay={2}
        onEventClick={(event) => setPicked(`Event: ${event.title}`)}
        onSlotClick={(date) =>
          setPicked(`Empty place: ${date.toLocaleString("en")}`)
        }
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">{picked}</p>
    </div>
  );
}
