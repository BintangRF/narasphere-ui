import { MultiSelect } from "narasphere-ui";

const toppings = [
  "Cheese",
  "Mushroom",
  "Pepperoni",
  "Olive",
  "Onion",
  "Pineapple",
  "Jalapeño",
].map((t) => ({
  value: t,
  label: t,
}));

export default function MultiSelectMax() {
  return (
    <div className="w-full max-w-sm">
      <MultiSelect
        label="Toppings"
        placeholder="Choose up to 3"
        options={toppings}
        maxSelected={3}
        searchable={false}
        hint="Maximum 3 toppings"
      />
    </div>
  );
}
