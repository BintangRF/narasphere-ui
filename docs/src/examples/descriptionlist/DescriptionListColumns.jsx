import { DescriptionList } from "narasphere-ui";

const items = [
  { label: "Order", value: "SO-2041" },
  { label: "Date", value: "12 Mar 2026" },
  { label: "Status", value: "Shipped" },
  { label: "Warehouse", value: "Jakarta" },
  { label: "Payment", value: "Net 30" },
  { label: "Notes", value: "" },
];

export default function DescriptionListColumns() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <DescriptionList items={items} columns={3} />
      <DescriptionList items={items.slice(0, 4)} inline />
    </div>
  );
}
