import { useState } from "react";
import { NavMenu } from "narasphere-ui";

const dot = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

export default function NavMenuBadges() {
  const [current, setCurrent] = useState("/inbox");
  const go = (item, e) => {
    e.preventDefault();
    setCurrent(item.href);
  };

  return (
    <div className="w-64">
      <NavMenu
        label="Workspace"
        current={current}
        items={[
          {
            label: "Inbox",
            href: "/inbox",
            icon: dot,
            badge: 12,
            onSelect: go,
          },
          {
            label: "Approvals",
            href: "/approvals",
            icon: dot,
            badge: 3,
            onSelect: go,
          },
          { label: "Reports", href: "/reports", icon: dot, onSelect: go },
          { label: "Billing", href: "/billing", icon: dot, disabled: true },
          { type: "separator" },
          { label: "Help", icon: dot, onSelect: () => alert("Opening help") },
        ]}
      />
    </div>
  );
}
