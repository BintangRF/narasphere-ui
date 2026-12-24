import { useState } from "react";
import {
  Button,
  DatePicker,
  Dialog,
  Input,
  SelectDropdown,
  dialog,
  toast,
} from "narasphere-ui";

const priorities = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
];

// The fields keep their own state. It is a child of the dialog, so it starts
// empty every time the dialog opens.
function NewTaskForm() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("normal");
  const [due, setDue] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    dialog.close("new-task");
    toast.success("Task created", { description: title });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <SelectDropdown
        label="Priority"
        options={priorities}
        value={priority}
        onChange={setPriority}
      />
      <DatePicker label="Due date" value={due} onChange={setDue} />
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => dialog.close("new-task")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={!title}>
          Create task
        </Button>
      </div>
    </form>
  );
}

export default function DialogForm() {
  return (
    <>
      <Button onClick={() => dialog.open("new-task")}>New task</Button>
      <Dialog
        id="new-task"
        title="New task"
        description="Dropdowns and date pickers open inside the dialog."
      >
        <NewTaskForm />
      </Dialog>
    </>
  );
}
