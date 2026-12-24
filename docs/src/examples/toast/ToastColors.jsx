import { Button, toast } from "narasphere-ui";

// color takes any CSS color. It colors the border, the icon and the timer bar
// of this toast, instead of the color of its variant.
export default function ToastColors() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() => toast("Added to your list", { color: "#8b5cf6" })}
      >
        Purple
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Deployed", {
            color: "teal",
            description: "The success icon stays, the color changes.",
            timer: true,
            duration: 6000,
          })
        }
      >
        Teal success with timer
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          const id = toast.loading("Uploading...", { color: "#db2777" });
          setTimeout(() => toast.success("Uploaded", { id }), 2000);
        }}
      >
        Pink spinner
      </Button>
    </div>
  );
}
