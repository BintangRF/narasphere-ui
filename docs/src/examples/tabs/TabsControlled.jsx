import { useState } from "react";
import { Button, Tabs } from "narasphere-ui";

export default function TabsControlled() {
  const [tab, setTab] = useState("one");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Tabs
        value={tab}
        onChange={setTab}
        label="Steps"
        items={[
          { value: "one", label: "One", content: "First panel." },
          { value: "two", label: "Two", content: "Second panel." },
          { value: "three", label: "Three", content: "Third panel." },
        ]}
      />
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => setTab("three")}>
          Go to Three
        </Button>
        <span className="text-sm text-(--ui-fg-muted)">Selected: {tab}</span>
      </div>
    </div>
  );
}
