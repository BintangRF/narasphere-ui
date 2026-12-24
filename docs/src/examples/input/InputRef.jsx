import { useRef } from "react";
import { Button, Input } from "narasphere-ui";

export default function InputRef() {
  const inputRef = useRef(null);

  return (
    <div className="flex w-full max-w-sm items-end gap-2">
      <div className="flex-1">
        <Input ref={inputRef} label="Search" placeholder="Type to search…" />
      </div>
      <Button variant="outline" onClick={() => inputRef.current?.focus()}>
        Focus
      </Button>
    </div>
  );
}
