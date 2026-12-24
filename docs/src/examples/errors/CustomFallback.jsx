import { Button, SelectDropdown } from "narasphere-ui";

export default function CustomFallback() {
  return (
    <div className="w-full max-w-sm">
      <SelectDropdown
        label="Country"
        options={null}
        onComponentError={(error) =>
          console.warn("Report to your logger:", error.message)
        }
        errorFallback={({ reset }) => (
          <div className="grid gap-2 rounded-lg border border-(--ui-border-subtle) p-4 text-sm text-(--ui-fg-muted)">
            Countries are unavailable right now.
            <Button
              variant="outline"
              onClick={reset}
              className="justify-self-start"
            >
              Retry
            </Button>
          </div>
        )}
      />
    </div>
  );
}
