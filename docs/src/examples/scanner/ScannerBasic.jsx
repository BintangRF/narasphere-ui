import { useState } from "react";
import { QRCode, Scanner } from "narasphere-ui";

export default function ScannerBasic() {
  const [reads, setReads] = useState([]);
  return (
    <div className="flex w-full flex-wrap items-start gap-6">
      <Scanner
        allowImage
        onScan={(read) => setReads((list) => [read, ...list].slice(0, 5))}
        className="sm:w-64"
      />
      <div className="flex flex-col gap-3">
        <QRCode value="ORDER-1042" showText className="w-32" />
        <ul className="m-0 list-none p-0 text-sm" aria-label="Codes read">
          {reads.length === 0 && <li>Nothing read yet.</li>}
          {reads.map((read, i) => (
            <li key={`${read.value}-${i}`}>
              {read.value}{" "}
              <span className="text-(--ui-fg-muted)">({read.format})</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
