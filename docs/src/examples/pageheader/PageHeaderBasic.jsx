import { Button, PageHeader } from "narasphere-ui";

export default function PageHeaderBasic() {
  return (
    <div className="w-full">
      <PageHeader
        breadcrumbs={[
          { label: "Sales", href: "#/" },
          { label: "Orders", href: "#/" },
          { label: "SO-2041" },
        ]}
        title="Order SO-2041"
        description="Created on 12 Mar 2026 by Ada Lovelace."
        actions={
          <>
            <Button variant="outline">Print</Button>
            <Button>Edit</Button>
          </>
        }
      />
    </div>
  );
}
