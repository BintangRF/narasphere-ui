import { useState } from "react";
import { Button, DropdownMenu } from "narasphere-ui";

export default function DropdownMenuKeepOpen() {
  const [count, setCount] = useState(0);

  return (
    <DropdownMenu
      closeOnSelect={false}
      items={[
        { label: "Add one", onSelect: () => setCount((c) => c + 1) },
        {
          label: "Remove one",
          onSelect: () => setCount((c) => Math.max(0, c - 1)),
        },
      ]}
    >
      <Button variant="outline">Basket ({count})</Button>
    </DropdownMenu>
  );
}
