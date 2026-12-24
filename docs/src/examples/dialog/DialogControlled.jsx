import { useState } from "react";
import { Button, Dialog } from "narasphere-ui";

// Only when the open state must live in your own code, for example to sync it
// with the URL or with other state. Otherwise use an id (see above).
export default function DialogControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Terms of service"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Decline
            </Button>
            <Button onClick={() => setOpen(false)}>Accept</Button>
          </>
        }
      >
        Please read and accept the terms to continue. Press Escape, click the
        backdrop or use the close button to dismiss this dialog.
      </Dialog>
    </>
  );
}
