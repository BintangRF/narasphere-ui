import { PageHeader } from "narasphere-ui";

// A part you do not give is not shown. level={2} for a page that has an h1.
export default function PageHeaderMinimal() {
  return (
    <div className="w-full">
      <PageHeader
        level={2}
        title="Settings"
        description="Company details, taxes and numbering."
      />
    </div>
  );
}
