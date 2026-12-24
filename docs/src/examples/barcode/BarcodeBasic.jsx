import { Barcode } from "narasphere-ui";

export default function BarcodeBasic() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Barcode value="INV-2026-0042" />
      <Barcode value="8991234567890" text="8 991234 567890" />
    </div>
  );
}
