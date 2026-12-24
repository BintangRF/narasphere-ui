import { Button, DropdownMenu } from "narasphere-ui";

const dot = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <circle cx="12" cy="12" r="5" />
  </svg>
);

export default function DropdownMenuGroups() {
  return (
    <DropdownMenu
      label="Account"
      items={[
        { type: "label", label: "Signed in as ana@example.com" },
        { label: "Profile", icon: dot, href: "#/components/dropdown-menu" },
        { label: "Billing", icon: dot, disabled: true },
        {
          label: "Documentation",
          href: "https://example.com",
          target: "_blank",
        },
        { type: "separator" },
        { label: "Sign out", variant: "danger" },
      ]}
    >
      <Button variant="outline">Account</Button>
    </DropdownMenu>
  );
}
