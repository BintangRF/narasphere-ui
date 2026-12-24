import { Button, Popover } from "narasphere-ui";

export default function PopoverBasic() {
  return (
    <Popover
      content={
        <div className="grid gap-1">
          <strong>Invoice INV-2041</strong>
          <span>Due on 30 December, 3 items.</span>
        </div>
      }
    >
      <Button variant="outline">Details</Button>
    </Popover>
  );
}
