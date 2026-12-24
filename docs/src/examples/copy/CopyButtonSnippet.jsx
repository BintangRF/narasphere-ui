import { CopyButton } from "narasphere-ui";

const command = "npm install narasphere-ui react-hook-form";

export default function CopyButtonSnippet() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-lg border border-(--ui-border-subtle) bg-(--ui-bg-muted) py-2 pr-2 pl-4">
      <code className="min-w-0 text-sm break-all text-(--ui-fg)">
        {command}
      </code>
      <CopyButton
        value={command}
        aria-label="Copy command"
        variant="secondary"
      />
    </div>
  );
}
