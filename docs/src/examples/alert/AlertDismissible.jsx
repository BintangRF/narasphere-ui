import { useState } from "react";
import { Alert, Button } from "narasphere-ui";

export default function AlertDismissible() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="grid w-full max-w-xl gap-3">
      {visible ? (
        <Alert
          variant="success"
          title="Welcome back"
          onClose={() => setVisible(false)}
        >
          You signed in from a new device.
        </Alert>
      ) : (
        <Button variant="outline" onClick={() => setVisible(true)}>
          Show the alert again
        </Button>
      )}
    </div>
  );
}
