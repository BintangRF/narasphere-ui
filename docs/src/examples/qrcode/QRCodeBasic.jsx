import { QRCode } from "narasphere-ui";

export default function QRCodeBasic() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <QRCode value="https://example.com/orders/1042" />
      <QRCode value="PLT-0007" showText />
    </div>
  );
}
