import { z } from "zod";
import { formatCurrency } from "narasphere-ui";
import {
  Form,
  FormCurrencyInput,
  FormNumberInput,
  FormSubmit,
} from "narasphere-ui/form";

const schema = z.object({
  price: z.number({ error: "Price is required" }),
  quantity: z.number().int().min(1),
});

// children can be a function that receives the form (watch, setValue, reset…)
export default function WatchValues() {
  return (
    <Form
      schema={schema}
      defaultValues={{ price: 25000, quantity: 2 }}
      onSubmit={() => {}}
      className="w-full max-w-sm"
    >
      {(form) => {
        const [price, quantity] = form.watch(["price", "quantity"]);
        const total = (price ?? 0) * (quantity ?? 0);
        return (
          <>
            <FormCurrencyInput name="price" label="Price" />
            <FormNumberInput name="quantity" label="Quantity" min={1} />
            <p className="m-0 text-sm text-(--ui-fg-muted)">
              Total:{" "}
              <strong className="text-(--ui-fg)">
                Rp {formatCurrency(total)}
              </strong>
            </p>
            <FormSubmit>Add to cart</FormSubmit>
          </>
        );
      }}
    </Form>
  );
}
