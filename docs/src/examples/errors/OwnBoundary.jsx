import { useState } from "react";
import { Button, ErrorBoundary } from "narasphere-ui";

// Your own component with a bug: it crashes on the third click.
function BuggyCounter() {
  const [count, setCount] = useState(0);
  if (count === 3) throw new Error("Counter crashed at 3");
  return (
    <Button onClick={() => setCount(count + 1)}>Clicked {count} times</Button>
  );
}

export default function OwnBoundary() {
  return (
    <ErrorBoundary
      name="Counter"
      fallback={({ error, reset }) => (
        <div className="grid justify-items-start gap-2 text-sm text-(--ui-fg-muted)">
          <span>Oops: {error.message}</span>
          <Button variant="outline" onClick={reset}>
            Reset counter
          </Button>
        </div>
      )}
    >
      <BuggyCounter />
    </ErrorBoundary>
  );
}
