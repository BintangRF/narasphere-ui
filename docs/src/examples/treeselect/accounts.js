// The chart of accounts the TreeSelect examples choose from.
/** @type {import("narasphere-ui").TreeNode[]} */
export const accounts = [
  {
    id: "assets",
    label: "Assets",
    children: [
      {
        id: "cash",
        label: "Cash and bank",
        children: [
          { id: "petty", label: "Petty cash" },
          { id: "bca", label: "Bank BCA" },
          { id: "mandiri", label: "Bank Mandiri" },
        ],
      },
      { id: "stock", label: "Inventory" },
      { id: "receivable", label: "Accounts receivable" },
    ],
  },
  {
    id: "liabilities",
    label: "Liabilities",
    children: [
      { id: "payable", label: "Accounts payable" },
      { id: "tax", label: "Tax payable", disabled: true },
    ],
  },
  { id: "equity", label: "Equity" },
];
