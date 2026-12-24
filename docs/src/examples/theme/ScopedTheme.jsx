import { Button, Checkbox, Input, SelectDropdown } from "narasphere-ui";

const options = [
  { value: "id", label: "Indonesia" },
  { value: "sg", label: "Singapore" },
];

// data-theme works on any element, not only <html>.
// Give the wrapper the theme background with bg-(--ui-bg).
function Panel({ theme }) {
  return (
    <div
      data-theme={theme}
      className="grid gap-3 rounded-xl border border-(--ui-border-subtle) bg-(--ui-bg) p-5 text-(--ui-fg)"
    >
      <p className="m-0 text-xs font-semibold tracking-wide text-(--ui-fg-muted) uppercase">
        {theme}
      </p>
      <Input label="Name" placeholder="Jane Doe" />
      <SelectDropdown label="Country" options={options} placeholder="Select…" />
      <Checkbox label="Remember me" defaultChecked />
      <Button>Save</Button>
    </div>
  );
}

export default function ScopedTheme() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Panel theme="light" />
      <Panel theme="dark" />
    </div>
  );
}
