import { useState } from "react";
import { Button } from "narasphere-ui";

export default function ButtonLoading() {
  const [saving, setSaving] = useState(false);

  function handleSave() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500); // simulate a request
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button loading={saving} onClick={handleSave}>
        Save changes
      </Button>
      <Button
        variant="outline"
        loading={saving}
        loadingText="Saving..."
        onClick={handleSave}
      >
        With loadingText
      </Button>
    </div>
  );
}
