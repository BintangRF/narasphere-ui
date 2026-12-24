import { Button, toast } from "narasphere-ui";

export default function ToastPersistent() {
  function upload() {
    // Same id: the toast is replaced instead of a second one being added.
    const id = toast.loading("Uploading 3 files...");
    setTimeout(() => toast.success("3 files uploaded", { id }), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={upload}>
        Upload
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast("I stay until you close me", { duration: Infinity })
        }
      >
        Keep on screen
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          // A list goes in description. The same id keeps it to one toast.
          toast.error("Fix 2 fields to continue", {
            id: "signup-errors",
            duration: Infinity,
            description: (
              <ul className="m-0 list-disc pl-5">
                <li>Enter a valid email address.</li>
                <li>The password needs at least 8 characters.</li>
              </ul>
            ),
          })
        }
      >
        Keep a list on screen
      </Button>
      <Button variant="outline" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
    </div>
  );
}
