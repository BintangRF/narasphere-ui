import { useRef, useState } from "react";
import { SearchSelect } from "narasphere-ui";

const allUsers = [
  "Andi Pratama",
  "Budi Santoso",
  "Citra Lestari",
  "Dewi Anggraini",
  "Eko Saputra",
  "Fajar Nugroho",
  "Gita Permata",
  "Hendra Wijaya",
  "Intan Maharani",
  "Joko Susilo",
].map((name, i) => ({
  value: i + 1,
  label: name,
  description: `${name.split(" ")[0].toLowerCase()}@company.com`,
}));

// Simulates an API call. Replace it with fetch(`/api/users?q=${query}`)
const searchUsers = (query) =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          allUsers.filter((u) =>
            u.label.toLowerCase().includes(query.toLowerCase()),
          ),
        ),
      600,
    ),
  );

export default function SearchSelectAsync() {
  const [options, setOptions] = useState(allUsers.slice(0, 5));
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);

  async function handleSearch(query) {
    // Responses can arrive out of order ("a" after "and"): only the
    // newest request may update the list.
    const request = ++latest.current;
    setLoading(true);
    const result = await searchUsers(query);
    if (request !== latest.current) return;
    setOptions(result);
    setLoading(false);
  }

  return (
    <div className="w-full max-w-sm">
      <SearchSelect
        label="Assignee"
        placeholder="Type a name…"
        options={options}
        onSearch={handleSearch}
        loading={loading}
        clearable
      />
    </div>
  );
}
