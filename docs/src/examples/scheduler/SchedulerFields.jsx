import { useState } from "react";
import { Scheduler } from "narasphere-ui";
import { events as first } from "./events";

// Which fields the form has, in which order. A text is a built-in field; an
// object is a field of your own, saved on the event under its name.
/** @type {(string | import("narasphere-ui").SchedulerField)[]} */
const fields = [
  "title",
  "allDay",
  "start",
  "end",
  {
    name: "line",
    label: "Line",
    type: "select",
    placeholder: "Choose a line",
    required: true,
    options: [
      { value: "a", label: "Line A" },
      { value: "b", label: "Line B" },
    ],
  },
  {
    name: "crew",
    label: "Crew",
    type: "number",
    placeholder: "How many people",
  },
  { name: "urgent", label: "Urgent", type: "switch" },
  "notes",
];

export default function SchedulerFields() {
  const [events, setEvents] = useState(first);
  return (
    <Scheduler
      editable
      events={events}
      fields={fields}
      defaultView="week"
      label="Plan with your own fields"
      // A check of your own. The message is shown in the form.
      validate={(event) =>
        event.urgent && !event.notes
          ? "Say why it is urgent in the notes."
          : undefined
      }
      // The form waits for this. Throw to keep it open with a message.
      onEventCreate={async (event) => {
        await new Promise((done) => setTimeout(done, 400));
        setEvents((all) => [...all, event]);
      }}
      onEventUpdate={(event) =>
        setEvents((all) => all.map((e) => (e.id === event.id ? event : e)))
      }
      onEventDelete={(event) =>
        setEvents((all) => all.filter((e) => e.id !== event.id))
      }
    />
  );
}
