import { useState } from "react";
import { SearchInput } from "narasphere-ui";

const fruits = [
  "Apple",
  "Banana",
  "Cherry",
  "Durian",
  "Mango",
  "Orange",
  "Papaya",
  "Rambutan",
];

export default function SearchFilter() {
  const [query, setQuery] = useState("");
  const results = fruits.filter((f) =>
    f.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="grid w-full max-w-sm gap-3">
      <SearchInput
        placeholder="Filter fruits…"
        debounce={150}
        onSearch={setQuery}
      />
      <ul className="m-0 grid list-none gap-1 p-0 text-sm text-(--ui-fg-label)">
        {results.map((f) => (
          <li key={f}>{f}</li>
        ))}
        {results.length === 0 && (
          <li className="text-(--ui-fg-subtle)">No results</li>
        )}
      </ul>
    </div>
  );
}
