import { Button, Dialog, dialog, toast, useDialog } from "narasphere-ui";

const projects = ["Website redesign", "Mobile app", "Annual report"];

// One dialog for every row. The row passes its project as data when it opens
// the dialog, and the dialog reads it back with useDialog.
function DeleteDialog() {
  const { data: project, close } = useDialog("delete-project");

  return (
    <Dialog
      id="delete-project"
      role="alertdialog"
      className="max-w-sm"
      showClose={false}
      title={`Delete ${project}?`}
      description="All files and members are removed for good. This cannot be undone."
      footer={
        <>
          <Button variant="outline" autoFocus onClick={close}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              close();
              toast.success(`${project} deleted`);
            }}
          >
            Delete
          </Button>
        </>
      }
    />
  );
}

export default function DialogConfirm() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      {projects.map((name) => (
        <div
          key={name}
          className="flex items-center justify-between gap-3 text-sm"
        >
          {name}
          <Button
            variant="danger"
            onClick={() => dialog.open("delete-project", name)}
          >
            Delete
          </Button>
        </div>
      ))}
      <DeleteDialog />
    </div>
  );
}
