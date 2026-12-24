import { useState } from "react";
import { MultiSelect } from "narasphere-ui";

const skills = [
  "React",
  "Vue",
  "Angular",
  "Svelte",
  "Node.js",
  "TypeScript",
  "Tailwind CSS",
  "GraphQL",
  "PostgreSQL",
].map((s) => ({ value: s.toLowerCase(), label: s }));

export default function MultiSelectBasic() {
  const [selected, setSelected] = useState(["react", "tailwind css"]);

  return (
    <div className="grid w-full max-w-sm gap-2">
      <MultiSelect
        label="Skills"
        placeholder="Pick your skills…"
        options={skills}
        value={selected}
        onChange={setSelected}
        clearable
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(selected)}
      </p>
    </div>
  );
}
