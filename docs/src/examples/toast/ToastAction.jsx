import { Button, toast } from "narasphere-ui";

export default function ToastAction() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.success("Message archived", {
          description: "It moved to the archive folder.",
          action: {
            label: "Undo",
            onClick: () => toast("Message restored"),
          },
        })
      }
    >
      Archive message
    </Button>
  );
}
