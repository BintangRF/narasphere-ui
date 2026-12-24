import { Button, Dialog, dialog } from "narasphere-ui";

// No useState: the open state is global. Open it by id from anywhere.
export default function DialogBasic() {
  return (
    <>
      <Button onClick={() => dialog.open("invite")}>Open dialog</Button>

      <Dialog
        id="invite"
        title="Invite your team"
        description="They will get an email with a link to join."
        footer={
          <>
            <Button variant="outline" onClick={() => dialog.close("invite")}>
              Not now
            </Button>
            <Button onClick={() => dialog.close("invite")}>Send invites</Button>
          </>
        }
      >
        Anyone with the link can see the projects you share with them.
      </Dialog>
    </>
  );
}
