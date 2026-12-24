import { Button, Dialog, dialog } from "narasphere-ui";

// The width is set inside the dialog (max-w-lg). className lands on the panel.
export default function DialogWidth() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => dialog.open("width-narrow")}>
        Narrow
      </Button>
      <Dialog
        id="width-narrow"
        className="max-w-xs"
        title="Narrow"
        description="max-w-xs in className."
      />
      <Button variant="outline" onClick={() => dialog.open("width-wide")}>
        Wide
      </Button>
      <Dialog
        id="width-wide"
        className="max-w-3xl"
        title="Wide"
        description="max-w-3xl in className. It is never wider than the screen."
      />
    </div>
  );
}
