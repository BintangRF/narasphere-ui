import { PhoneInput } from "narasphere-ui";

const countries = [
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "MY", name: "Malaysia", dial: "+60" },
  { code: "ID", name: "Indonesia", dial: "+62" },
];

export default function PhoneCountries() {
  return (
    <div className="w-full max-w-sm">
      <PhoneInput
        label="Phone"
        countries={countries}
        defaultCountry="SG"
        placeholder="8123 4567"
      />
    </div>
  );
}
