import { Button, Dialog, dialog } from "narasphere-ui";

// placement: "center" (default), "top", "left" or "right" (a drawer).
export default function DialogPlacement() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => dialog.open("place-right")}>
        Drawer on the right
      </Button>
      <Dialog
        id="place-right"
        placement="right"
        title="Filters"
        description="A panel along the edge, full height."
        footer={
          <Button onClick={() => dialog.close("place-right")}>Apply</Button>
        }
      >
        Put a long form or a list of options here.
      </Dialog>
      <Button variant="outline" onClick={() => dialog.open("place-left")}>
        Drawer on the left
      </Button>
      <Dialog
        id="place-left"
        placement="left"
        title="Menu"
        description="The same, from the left."
      />
      <Button variant="outline" onClick={() => dialog.open("place-top")}>
        Near the top
      </Button>
      <Dialog
        id="place-top"
        placement="top"
        title="Near the top"
        description="A window that sits high, the way a search box does."
      />
    </div>
  );
}
