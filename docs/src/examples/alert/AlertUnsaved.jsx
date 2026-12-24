import { useState } from "react";
import { Alert, Button, Textarea } from "narasphere-ui";

// An alert that shows and hides by itself, because it depends on state.
export default function AlertUnsaved() {
  const [saved, setSaved] = useState("Meeting notes");
  const [text, setText] = useState(saved);
  const dirty = text !== saved;

  return (
    <div className="grid w-full max-w-xl gap-3">
      {dirty && (
        <Alert
          variant="warning"
          title="You have unsaved changes"
          action={
            <>
              <Button onClick={() => setSaved(text)}>Save</Button>
              <Button variant="outline" onClick={() => setText(saved)}>
                Discard
              </Button>
            </>
          }
        />
      )}
      <Textarea
        label="Notes"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}
