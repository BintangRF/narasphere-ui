import { useState } from "react";
import { Input, Scheduler, Select } from "narasphere-ui";

const people = ["Ayu", "Budi", "Citra"].map((name) => ({
  value: name,
  label: name,
}));

/** @type {import("narasphere-ui").SchedulerEvent[]} */
const first = [];

export default function SchedulerCustomForm() {
  const [events, setEvents] = useState(first);
  return (
    <Scheduler
      editable
      events={events}
      label="Leave"
      labels={{ newEvent: "New leave", editEvent: "Change leave" }}
      onEventCreate={(event) => setEvents((all) => [...all, event])}
      onEventUpdate={(event) =>
        setEvents((all) => all.map((e) => (e.id === event.id ? event : e)))
      }
      onEventDelete={(event) =>
        setEvents((all) => all.filter((e) => e.id !== event.id))
      }
      // The whole form is yours. change() puts values on the draft; the
      // Scheduler still adds Save, Cancel and Delete, and checks the dates.
      renderForm={({ draft, change }) => (
        <>
          <Select
            label="Who"
            placeholder="Choose a person"
            options={people}
            value={draft.who ?? ""}
            onChange={(e) =>
              change({
                who: e.target.value,
                title: `${e.target.value} on leave`,
              })
            }
          />
          <Input
            label="Reason"
            value={draft.reason ?? ""}
            onChange={(e) => change({ reason: e.target.value })}
          />
        </>
      )}
    />
  );
}
