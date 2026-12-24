import { useState } from "react";
import { Alert, Button } from "narasphere-ui";

// A fake request that succeeds, then fails, then succeeds...
let calls = 0;
const save = () =>
  new Promise((resolve, reject) => {
    calls += 1;
    const ok = calls % 2 === 1;
    setTimeout(
      () => (ok ? resolve() : reject(new Error("The server did not answer."))),
      1000,
    );
  });

export default function AlertOnClick() {
  // "idle" | "saving" | "saved" | "failed"
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function handleSave() {
    setStatus("saving");
    try {
      await save();
      setStatus("saved");
    } catch (err) {
      setError(err.message);
      setStatus("failed");
    }
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div>
        <Button onClick={handleSave} disabled={status === "saving"}>
          {status === "saving" ? "Saving..." : "Save changes"}
        </Button>
      </div>

      {status === "saved" && (
        <Alert
          variant="success"
          title="Changes saved"
          onClose={() => setStatus("idle")}
        >
          Everything is up to date.
        </Alert>
      )}
      {status === "failed" && (
        <Alert
          variant="danger"
          title="Could not save"
          onClose={() => setStatus("idle")}
          action={
            <Button variant="outline" onClick={handleSave}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}
    </div>
  );
}
