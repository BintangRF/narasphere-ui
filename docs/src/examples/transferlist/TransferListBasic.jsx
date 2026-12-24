import { useState } from "react";
import { TransferList } from "narasphere-ui";

const permissions = [
  { value: "read", label: "Read orders" },
  { value: "write", label: "Edit orders" },
  { value: "delete", label: "Delete orders" },
  { value: "export", label: "Export reports" },
  { value: "admin", label: "Manage users", disabled: true },
];

export default function TransferListBasic() {
  const [granted, setGranted] = useState(["read"]);

  return (
    <div className="grid gap-3">
      <TransferList
        label="Permissions"
        titles={["Available", "Granted"]}
        options={permissions}
        value={granted}
        onChange={setGranted}
      />
      <span>Granted: {granted.join(", ") || "nothing"}</span>
    </div>
  );
}
