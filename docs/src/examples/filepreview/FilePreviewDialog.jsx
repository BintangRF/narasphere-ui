import { useMemo, useState } from "react";
import { Button, Dialog, FilePreview } from "narasphere-ui";
import { samples } from "./samples";

const attachments = [
  { id: "pdf", label: "Delivery note" },
  { id: "image", label: "Warehouse layout" },
  { id: "xlsx", label: "Order list" },
  { id: "docx", label: "Purchase agreement" },
];

// Attachments on a record: a button opens the file in a dialog. The preview is
// only made while the dialog is open.
export default function FilePreviewDialog() {
  const [open, setOpen] = useState(null);
  const file = useMemo(() => (open ? samples[open]() : null), [open]);
  const item = attachments.find((a) => a.id === open);

  return (
    <div className="flex flex-wrap gap-2">
      {attachments.map((a) => (
        <Button key={a.id} variant="outline" onClick={() => setOpen(a.id)}>
          {a.label}
        </Button>
      ))}
      <Dialog
        open={Boolean(open)}
        onOpenChange={(next) => !next && setOpen(null)}
        title={item?.label ?? "Attachment"}
        className="max-w-4xl"
      >
        {file && (
          <FilePreview
            file={file}
            toolbar
            className="max-sm:h-[70vh] sm:h-[60vh]"
          />
        )}
      </Dialog>
    </div>
  );
}
