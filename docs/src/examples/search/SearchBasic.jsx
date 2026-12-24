import { useState } from "react";
import { SearchInput } from "narasphere-ui";

export default function SearchBasic() {
  const [term, setTerm] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <SearchInput placeholder="Search products…" onSearch={setTerm} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Searching for: {term || "nothing yet"}
      </p>
    </div>
  );
}
