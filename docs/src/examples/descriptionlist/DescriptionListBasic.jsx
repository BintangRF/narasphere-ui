import { DescriptionList } from "narasphere-ui";

export default function DescriptionListBasic() {
  return (
    <div className="w-full max-w-sm">
      <DescriptionList
        items={[
          { label: "Customer", value: "PT Maju Jaya" },
          { label: "Email", value: "finance@majujaya.co.id" },
          { label: "Credit limit", value: "Rp 50.000.000" },
          { label: "Tax ID", value: null },
          { label: "Open invoices", value: 0 },
        ]}
      />
    </div>
  );
}
