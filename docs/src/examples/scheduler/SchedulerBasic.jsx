import { useState } from "react";
import { Scheduler } from "narasphere-ui";
import { events as first } from "./events";

export default function SchedulerBasic() {
  const [events, setEvents] = useState(first);
  return (
    <Scheduler
      editable
      events={events}
      label="Production plan"
      maxEventsPerDay={2}
      onEventCreate={(event) => setEvents((all) => [...all, event])}
      onEventUpdate={(event) =>
        setEvents((all) => all.map((e) => (e.id === event.id ? event : e)))
      }
      onEventDelete={(event) =>
        setEvents((all) => all.filter((e) => e.id !== event.id))
      }
    />
  );
}
