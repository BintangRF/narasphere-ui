import { useState } from "react";
import { InlineEdit } from "narasphere-ui";

export default function InlineEditBasic() {
  const [name, setName] = useState("Pallet order 1042");
  const [price, setPrice] = useState("1250000");
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit label="Order name" value={name} onChange={setName} />
      <InlineEdit
        label="Price"
        type="number"
        value={price}
        onChange={setPrice}
        format={(v) => `Rp ${Number(v).toLocaleString("id-ID")}`}
      />
      <InlineEdit label="Note" placeholder="Add a note" defaultValue="" />
    </div>
  );
}
