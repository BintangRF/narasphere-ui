import { QRCode } from "narasphere-ui";

const levels = /** @type {const} */ (["L", "M", "Q", "H"]);

export default function QRCodeLevels() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {levels.map((level) => (
        <QRCode
          key={level}
          value="https://example.com/orders/1042?ref=label"
          level={level}
          showText
          text={`Level ${level}`}
          className="w-28"
        />
      ))}
    </div>
  );
}
