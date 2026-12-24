import { Breadcrumb } from "narasphere-ui";

// With a router, put its link in `label` and style it yourself. This stand-in
// is a plain <a>; replace it with <Link to="..."> from your router.
const Link = ({ to, children }) => (
  <a
    href={to}
    className="text-(--ui-fg-muted) no-underline hover:text-(--ui-fg) hover:underline"
  >
    {children}
  </a>
);

export default function BreadcrumbRouter() {
  return (
    <Breadcrumb
      items={[
        { label: <Link to="#/">Home</Link> },
        { label: <Link to="#/form">Forms</Link> },
        { label: "Sign up" },
      ]}
    />
  );
}
