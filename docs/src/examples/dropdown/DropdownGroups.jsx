import { SelectDropdown } from "narasphere-ui";

const timezones = [
  { value: "Asia/Jakarta", label: "WIB (UTC+7)", group: "Indonesia" },
  { value: "Asia/Makassar", label: "WITA (UTC+8)", group: "Indonesia" },
  { value: "Asia/Jayapura", label: "WIT (UTC+9)", group: "Indonesia" },
  { value: "Asia/Singapore", label: "Singapore (UTC+8)", group: "Asia" },
  { value: "Asia/Tokyo", label: "Tokyo (UTC+9)", group: "Asia" },
  { value: "Europe/London", label: "London (UTC+0)", group: "Europe" },
];

export default function DropdownGroups() {
  return (
    <div className="w-full max-w-sm">
      <SelectDropdown
        label="Timezone"
        placeholder="Select timezone"
        options={timezones}
        clearable
      />
    </div>
  );
}
