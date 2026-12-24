import { Button, Dialog } from "narasphere-ui";

// The simplest case: the button and the dialog live together, no id needed.
export default function DialogTrigger() {
  return (
    <Dialog
      trigger={<Button>Open dialog</Button>}
      title="Invite your team"
      description="They will get an email with a link to join."
      footer={
        <>
          <Button variant="outline">Not now</Button>
          <Button>Send invites</Button>
        </>
      }
    >
      Anyone with the link can see the projects you share with them.
    </Dialog>
  );
}
