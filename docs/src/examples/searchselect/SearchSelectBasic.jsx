import { SearchSelect } from "narasphere-ui";

const countries = [
  "Indonesia",
  "Malaysia",
  "Singapore",
  "Thailand",
  "Philippines",
  "Vietnam",
  "Japan",
  "South Korea",
  "China",
  "India",
  "Australia",
  "Germany",
  "France",
  "Netherlands",
  "United Kingdom",
  "United States",
  "Canada",
  "Brazil",
].map((name) => ({
  value: name.toLowerCase().replaceAll(" ", "-"),
  label: name,
}));

export default function SearchSelectBasic() {
  return (
    <div className="w-full max-w-sm">
      <SearchSelect
        label="Country"
        placeholder="Search country…"
        options={countries}
        clearable
      />
    </div>
  );
}
