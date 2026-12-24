import { Button, toast } from "narasphere-ui";

export default function ToastVariants() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast("Event created")}>
        Default
      </Button>
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Could not save")}>
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.warning("Your session expires soon")}
      >
        Warning
      </Button>
      <Button variant="outline" onClick={() => toast.info("New version ready")}>
        Info
      </Button>
    </div>
  );
}
