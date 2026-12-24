import { Button, Dialog, dialog } from "narasphere-ui";

export default function DialogNested() {
  return (
    <>
      <Button onClick={() => dialog.open("settings")}>Open settings</Button>
      <Dialog id="settings" title="Settings">
        <Button variant="danger" onClick={() => dialog.open("reset-settings")}>
          Reset everything
        </Button>
        <Dialog
          id="reset-settings"
          role="alertdialog"
          className="max-w-sm"
          title="Reset all settings?"
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => dialog.close("reset-settings")}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  // No id: closes every open dialog.
                  dialog.close();
                }}
              >
                Reset
              </Button>
            </>
          }
        >
          Escape closes only the top dialog.
        </Dialog>
      </Dialog>
    </>
  );
}
