import { QRCode } from "narasphere-ui";

export default function QRCodeCaption() {
  return (
    <QRCode
      value="https://example.com/p/PLT-0007"
      className="w-36"
      text={
        <>
          <strong>Pallet 7</strong>
          <br />
          <span className="text-neutral-600">Scan to open the order</span>
        </>
      }
    />
  );
}
