import { Button, toast } from "narasphere-ui";

// timer: true shows a bar that shrinks over the time left.
// It stops while the pointer is over the toast or the keyboard focus is in it.
export default function ToastTimer() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Closing in 3 seconds", { timer: true, duration: 3000 })
        }
      >
        3 seconds
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Changes saved", {
            description: "Hover me and the bar stops.",
            timer: true,
            duration: 8000,
          })
        }
      >
        8 seconds, success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Your session expires soon", {
            timer: true,
            duration: 6000,
          })
        }
      >
        6 seconds, warning
      </Button>
    </div>
  );
}
