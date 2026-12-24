import { Button, Popover } from "narasphere-ui";

export default function PopoverAlign() {
  return (
    <div className="flex w-full justify-between">
      <Popover content="Opens from the start edge of the button.">
        <Button variant="outline">Start</Button>
      </Popover>
      <Popover align="end" content="Opens from the end edge of the button.">
        <Button variant="outline">End</Button>
      </Popover>
    </div>
  );
}
