import { useState } from "react";
import { TreeView } from "narasphere-ui";

const accounts = [
  {
    id: "assets",
    label: "Assets",
    children: [
      { id: "cash", label: "Cash" },
      {
        id: "bank",
        label: "Bank",
        children: [
          { id: "bca", label: "BCA" },
          { id: "mandiri", label: "Mandiri" },
        ],
      },
      { id: "receivable", label: "Receivable" },
    ],
  },
  {
    id: "liabilities",
    label: "Liabilities",
    children: [{ id: "payable", label: "Payable" }],
  },
  { id: "equity", label: "Equity" },
];

export default function TreeViewBasic() {
  const [selected, setSelected] = useState("bca");

  return (
    <div className="grid w-72 gap-3">
      <TreeView
        label="Chart of accounts"
        items={accounts}
        selected={selected}
        onSelectedChange={setSelected}
        defaultExpanded={["assets", "bank"]}
      />
      <span>Selected: {selected ?? "none"}</span>
    </div>
  );
}
