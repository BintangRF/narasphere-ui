import { Scheduler } from "narasphere-ui";
import { events } from "./events";

export default function SchedulerWeek() {
  return (
    <Scheduler
      events={events}
      defaultView="week"
      views={["week", "day"]}
      locale="id"
      label="Jadwal produksi"
      renderEvent={(event) => (
        <span className="truncate font-medium">{event.title}</span>
      )}
    />
  );
}
