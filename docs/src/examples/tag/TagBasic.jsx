import { useState } from "react";
import { TagInput } from "narasphere-ui";

export default function TagBasic() {
  const [tags, setTags] = useState(["react", "design-system"]);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <TagInput
        label="Tags"
        value={tags}
        onChange={setTags}
        hint="Press Enter or comma to add"
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(tags)}
      </p>
    </div>
  );
}
