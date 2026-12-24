import { InlineEdit } from "narasphere-ui";

// Pretend server: it refuses a name with "x" in it, after a short wait.
const save = (next) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (next.toLowerCase().includes("x")) {
        reject(new Error("The server does not accept this name."));
      } else resolve(undefined);
    }, 600);
  });

export default function InlineEditAsync() {
  return (
    <InlineEdit
      label="Supplier"
      defaultValue="PT Maju Jaya"
      onChange={save}
      validate={(next) => (next.length > 30 ? "At most 30 characters." : null)}
      required
      showActions
    />
  );
}
