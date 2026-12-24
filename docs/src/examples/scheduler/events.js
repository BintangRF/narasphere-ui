// A few weeks of production events around today, for the Scheduler examples.
const at = (days, hour = 0, minute = 0) => {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
};

/** @type {import("narasphere-ui").SchedulerEvent[]} */
export const events = [
  {
    id: "1",
    title: "Morning shift",
    start: at(0, 7),
    end: at(0, 15),
    variant: "info",
  },
  {
    id: "2",
    title: "Machine check",
    start: at(0, 9),
    end: at(0, 10, 30),
    variant: "warning",
  },
  {
    id: "3",
    title: "Supplier call",
    start: at(0, 9, 30),
    end: at(0, 10),
    variant: "primary",
  },
  {
    id: "4",
    title: "Pallet delivery",
    start: at(1, 13),
    end: at(1, 14),
    variant: "success",
  },
  {
    id: "5",
    title: "Quality audit",
    start: at(2, 10),
    end: at(2, 12),
    variant: "danger",
  },
  {
    id: "6",
    title: "Stock count",
    start: at(2),
    allDay: true,
    end: at(3),
    variant: "neutral",
  },
  {
    id: "7",
    title: "Factory visit",
    start: at(5, 14),
    end: at(5, 16),
    color: "#8b5cf6",
  },
  {
    id: "8",
    title: "Invoice run",
    start: at(0, 16),
    end: at(0, 17),
    variant: "primary",
  },
  {
    id: "9",
    title: "Safety briefing",
    start: at(0, 8),
    end: at(0, 8, 30),
    variant: "info",
  },
  {
    id: "10",
    title: "Restock",
    start: at(-2, 11),
    end: at(-2, 12),
    variant: "success",
  },
];
