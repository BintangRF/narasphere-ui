import { useState } from "react";
import { CurrencyInput } from "narasphere-ui";

export default function CurrencyBasic() {
  const [price, setPrice] = useState(1500000);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <CurrencyInput label="Price" value={price} onChange={setPrice} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: <code>{JSON.stringify(price)}</code>
      </p>
    </div>
  );
}
