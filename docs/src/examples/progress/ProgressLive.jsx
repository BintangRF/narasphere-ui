import { useEffect, useState } from "react";
import { Button, Progress } from "narasphere-ui";

export default function ProgressLive() {
  const [value, setValue] = useState(null);

  // Run a fake upload: 0 to 100 in steps.
  useEffect(() => {
    if (value === null || value >= 100) return;
    const timer = setTimeout(
      () => setValue((v) => Math.min(100, v + 5 + Math.random() * 10)),
      250,
    );
    return () => clearTimeout(timer);
  }, [value]);

  const done = value !== null && value >= 100;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress
        value={value ?? 0}
        variant={done ? "success" : "primary"}
        label={done ? "Upload complete" : "Uploading"}
        showValue
      />
      <Button
        variant="outline"
        loading={value !== null && !done}
        onClick={() => setValue(0)}
      >
        {done ? "Upload again" : "Start upload"}
      </Button>
    </div>
  );
}
