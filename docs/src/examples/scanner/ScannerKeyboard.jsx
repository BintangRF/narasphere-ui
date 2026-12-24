import { useState } from "react";
import { useKeyboardScanner } from "narasphere-ui";

export default function ScannerKeyboard() {
  const [code, setCode] = useState(null);
  useKeyboardScanner(setCode);
  return (
    <p className="m-0 text-sm">
      {code
        ? `The scanner read: ${code}`
        : "Point a USB scanner at a code. Nothing here needs focus, only that you are not typing in a field."}
    </p>
  );
}
