import { Select } from "narasphere-ui";

const cities = [
  {
    label: "Java",
    options: [
      { value: "jkt", label: "Jakarta" },
      { value: "bdg", label: "Bandung" },
      { value: "sby", label: "Surabaya" },
    ],
  },
  {
    label: "Bali & Nusa Tenggara",
    options: [
      { value: "dps", label: "Denpasar" },
      { value: "mtr", label: "Mataram" },
    ],
  },
];

export default function SelectGroups() {
  return (
    <div className="w-full max-w-sm">
      <Select
        label="City"
        placeholder="Select a city"
        options={cities}
        defaultValue=""
      />
    </div>
  );
}
