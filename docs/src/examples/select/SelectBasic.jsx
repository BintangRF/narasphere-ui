import { Select } from "narasphere-ui";

const roles = [
  { value: "admin", label: "Administrator" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
  { value: "guest", label: "Guest", disabled: true },
];

export default function SelectBasic() {
  return (
    <div className="w-full max-w-sm">
      <Select
        label="Role"
        placeholder="Choose a role"
        options={roles}
        defaultValue=""
      />
    </div>
  );
}
