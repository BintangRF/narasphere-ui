import { Link } from "narasphere-ui";

export default function LinkStates() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      <Link href="#/components/link" underline="always">
        Always
      </Link>
      <Link href="#/components/link" underline="hover">
        Hover
      </Link>
      <Link href="#/components/link" underline="none">
        None
      </Link>
      <Link href="#/components/link" disabled>
        Disabled
      </Link>
      <Link href="#/components/link" color="#db2777">
        Custom color
      </Link>
    </div>
  );
}
