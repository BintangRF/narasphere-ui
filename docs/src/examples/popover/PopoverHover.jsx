import { Button, Popover } from "narasphere-ui";

export default function PopoverHover() {
  return (
    <Popover
      trigger="hover"
      content={
        <div className="grid gap-1">
          <strong>Ana Putri</strong>
          <span>Finance manager, Jakarta office.</span>
        </div>
      }
    >
      <Button variant="outline">Ana Putri</Button>
    </Popover>
  );
}
