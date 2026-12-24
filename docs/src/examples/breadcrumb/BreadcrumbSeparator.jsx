import { Breadcrumb } from "narasphere-ui";

const items = [
  { label: "Shop", href: "#/" },
  { label: "Shoes", href: "#/" },
  { label: "Running" },
];

export default function BreadcrumbSeparator() {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={items} separator="/" />
      <Breadcrumb items={items} separator="›" />
    </div>
  );
}
