import { Accordion } from "narasphere-ui";

const items = [
  {
    value: "shipping",
    title: "How long does shipping take?",
    content: "Orders arrive in 3 to 5 working days.",
  },
  {
    value: "returns",
    title: "Can I return an item?",
    content: "Yes, within 30 days, as long as it is unused.",
  },
  {
    value: "support",
    title: "How do I contact support?",
    content: "Write to us any time. We answer within one working day.",
  },
  {
    value: "gift",
    title: "Gift wrapping",
    content: "Not available at the moment.",
    disabled: true,
  },
];

export default function AccordionBasic() {
  return (
    <div className="w-full max-w-md">
      <Accordion items={items} defaultValue="shipping" />
    </div>
  );
}
