import { OTPInput } from "narasphere-ui";

export default function OTPVariants() {
  return (
    <div className="grid gap-6">
      <OTPInput label="PIN" length={4} mask />
      <OTPInput label="Voucher code" length={8} type="alphanumeric" />
    </div>
  );
}
