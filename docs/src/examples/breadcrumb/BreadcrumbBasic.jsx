import { Breadcrumb } from "narasphere-ui";

export default function BreadcrumbBasic() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "#/" },
        { label: "Components", href: "#/components/button" },
        { label: "Breadcrumb" },
      ]}
    />
  );
}
