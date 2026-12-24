import { Button, toast } from "narasphere-ui";

// A fake request that fails every other time.
let attempt = 0;
const save = () =>
  new Promise((resolve, reject) => {
    attempt += 1;
    const ok = attempt % 2 === 1;
    setTimeout(() => (ok ? resolve({ name: "Report" }) : reject()), 1500);
  });

export default function ToastPromise() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.promise(save(), {
          loading: "Saving...",
          success: (data) => `${data.name} saved`,
          error: "Could not save, try again",
        })
      }
    >
      Save (succeeds, then fails, then succeeds...)
    </Button>
  );
}
