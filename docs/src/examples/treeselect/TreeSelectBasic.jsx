import { useState } from "react";
import { TreeSelect } from "narasphere-ui";
import { accounts } from "./accounts";

export default function TreeSelectBasic() {
  const [account, setAccount] = useState("bca");
  return (
    <div className="w-full max-w-sm">
      <TreeSelect
        label="Parent account"
        items={accounts}
        value={account}
        onChange={setAccount}
        clearable
      />
    </div>
  );
}
