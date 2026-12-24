import { useState } from "react";
import { CurrencyInput } from "narasphere-ui";

export default function CurrencyDecimals() {
  const [amount, setAmount] = useState(1234.5);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <CurrencyInput
        label="Amount"
        decimals={2}
        value={amount}
        onChange={setAmount}
        hint="Two decimals, padded with zeros on blur"
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: <code>{JSON.stringify(amount)}</code>
      </p>
    </div>
  );
}
