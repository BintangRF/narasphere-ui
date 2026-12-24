import { CurrencyInput } from "narasphere-ui";

export default function CurrencyCustom() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <CurrencyInput
        label="US Dollar"
        prefix="$"
        decimals={2}
        defaultValue={99.9}
      />
      <CurrencyInput
        label="Euro"
        prefix="€"
        decimals={2}
        decimalSeparator=","
        defaultValue={1234.56}
      />
      <CurrencyInput
        label="Balance adjustment"
        allowNegative
        defaultValue={-250000}
      />
    </div>
  );
}
