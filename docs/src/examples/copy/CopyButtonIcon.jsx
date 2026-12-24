import { CopyButton, toast } from "narasphere-ui";

// No children: an icon button. aria-label names it for screen readers.
export default function CopyButtonIcon() {
  return (
    <CopyButton
      value="ORD-2048"
      aria-label="Copy order number"
      onCopy={(text) => toast.success(`Copied ${text}`)}
    />
  );
}
