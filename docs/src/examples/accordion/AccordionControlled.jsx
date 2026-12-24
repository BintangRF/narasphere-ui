import { useState } from "react";
import { Accordion, Button } from "narasphere-ui";

const items = [
  { value: "a", title: "First", content: "Content of the first panel." },
  { value: "b", title: "Second", content: "Content of the second panel." },
];

export default function AccordionControlled() {
  const [open, setOpen] = useState("a");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Accordion items={items} value={open} onChange={setOpen} />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setOpen("b")}>
          Open second
        </Button>
        <Button variant="outline" onClick={() => setOpen(null)}>
          Close all
        </Button>
      </div>
    </div>
  );
}
