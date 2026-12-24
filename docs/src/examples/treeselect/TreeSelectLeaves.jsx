import { TreeSelect } from "narasphere-ui";
import { accounts } from "./accounts";

export default function TreeSelectLeaves() {
  return (
    <div className="w-full max-w-sm">
      <TreeSelect
        label="Post to"
        hint="Only the last level can be posted to."
        items={accounts}
        name="account"
        placeholder="Choose an account"
        onlyLeaves
        showPath
        required
      />
    </div>
  );
}
