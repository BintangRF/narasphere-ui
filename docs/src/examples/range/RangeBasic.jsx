import { useState } from "react";
import { RangeSlider, formatCurrency } from "narasphere-ui";

export default function RangeBasic() {
  const [price, setPrice] = useState([200000, 800000]);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <RangeSlider
        label="Price range"
        min={0}
        max={1000000}
        step={10000}
        minStepsBetween={10}
        value={price}
        onChange={setPrice}
        formatValue={(v) => `Rp ${formatCurrency(v)}`}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(price)}
      </p>
    </div>
  );
}
