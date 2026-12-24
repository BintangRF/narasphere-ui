import { useState } from "react";
import { NavMenu } from "narasphere-ui";

const items = [
  { type: "label", label: "Sales" },
  { label: "Dashboard", href: "/dashboard" },
  {
    label: "Orders",
    children: [
      { label: "All orders", href: "/orders" },
      { label: "New order", href: "/orders/new" },
      { label: "Returns", href: "/orders/returns" },
    ],
  },
  { label: "Customers", href: "/customers" },
  { type: "separator" },
  { type: "label", label: "Stock" },
  {
    label: "Warehouse",
    children: [
      { label: "Items", href: "/items" },
      { label: "Transfers", href: "/transfers" },
    ],
  },
];

export default function NavMenuBasic() {
  const [current, setCurrent] = useState("/orders/new");

  return (
    <div className="w-64">
      <NavMenu
        items={items}
        current={current}
        onSelect={(item, e) => {
          // The docs page has its own router: stay here.
          e.preventDefault();
          setCurrent(item.href);
        }}
      />
    </div>
  );
}
