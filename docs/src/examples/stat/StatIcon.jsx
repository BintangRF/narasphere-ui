import { Stat } from "narasphere-ui";

const Users = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-5"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default function StatIcon() {
  return (
    <div className="w-full max-w-xs">
      <Stat
        label="Active users"
        value="2,847"
        change={312}
        hint="this week"
        icon={<Users />}
      />
    </div>
  );
}
