import { Accordion } from "narasphere-ui";

const items = ["Design", "Build", "Ship"].map((title) => ({
  value: title.toLowerCase(),
  title,
  content: `Everything about ${title.toLowerCase()}.`,
}));

// With multiple, value and defaultValue are arrays.
export default function AccordionMultiple() {
  return (
    <div className="w-full max-w-md">
      <Accordion multiple items={items} defaultValue={["design", "ship"]} />
    </div>
  );
}
