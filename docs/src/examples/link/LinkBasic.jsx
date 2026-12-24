import { Link } from "narasphere-ui";

export default function LinkBasic() {
  return (
    <p className="m-0 text-sm text-(--ui-fg-muted)">
      Read the <Link href="#/theming">theming guide</Link> or the{" "}
      <Link href="#/customizing">customizing guide</Link>.
    </p>
  );
}
