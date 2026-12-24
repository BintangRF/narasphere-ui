import { Link } from "narasphere-ui";

// external: opens a new tab, adds the icon and noopener noreferrer.
export default function LinkExternal() {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <Link href="https://react.dev" external>
        React documentation
      </Link>
      <Link href="https://tailwindcss.com" external underline="hover">
        Tailwind CSS
      </Link>
    </div>
  );
}
