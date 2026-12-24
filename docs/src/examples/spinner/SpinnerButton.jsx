import { useState } from "react";
import { Button } from "narasphere-ui";

export default function SpinnerButton() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1800); // simulate a request
  }

  return (
    <Button loading={saving} loadingText="Saving..." onClick={save}>
      Save changes
    </Button>
  );
}
