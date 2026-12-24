import { Timeline } from "narasphere-ui";

const items = [
  {
    title: "Order placed",
    time: "Mar 4, 09:12",
    description: "Payment received.",
  },
  {
    title: "Packed",
    time: "Mar 4, 14:30",
    description: "Left the warehouse in Jakarta.",
  },
  { title: "Delivered", time: "Mar 6, 11:05", variant: "success" },
];

export default function TimelineBasic() {
  return (
    <div className="w-full max-w-md">
      <Timeline items={items} />
    </div>
  );
}
