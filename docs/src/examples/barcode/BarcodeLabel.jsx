import { Barcode, Card } from "narasphere-ui";

export default function BarcodeLabel() {
  return (
    <Card className="flex max-w-xs flex-col gap-2 p-4">
      <strong>Pallet 7, Gate B</strong>
      <span className="text-sm text-(--ui-fg-muted)">
        PT Maju Jaya, 24 boxes
      </span>
      <Barcode
        value="PLT-0007"
        label="Pallet barcode PLT-0007"
        text={
          <>
            <strong className="tracking-widest">PLT-0007</strong>
            <br />
            <span className="text-neutral-600">24 boxes</span>
          </>
        }
        className="w-48"
        wrapperClassName="self-start border border-solid border-(--ui-border)"
      />
    </Card>
  );
}
