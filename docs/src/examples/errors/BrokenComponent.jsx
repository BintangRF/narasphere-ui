import { Button, Input, SelectDropdown } from "narasphere-ui";

export default function BrokenComponent() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Input label="Name" placeholder="This input still works" />

      {/* Bug: options must be an array. Only this dropdown fails. */}
      <SelectDropdown label="Country" options={null} />

      <Button onClick={() => alert("The rest of the page keeps working")}>
        Still clickable
      </Button>
    </div>
  );
}
