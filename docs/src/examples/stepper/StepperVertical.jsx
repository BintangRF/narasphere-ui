import { Stepper } from "narasphere-ui";

export default function StepperVertical() {
  return (
    <Stepper
      orientation="vertical"
      current={1}
      steps={[
        { label: "Order placed", description: "We received your order." },
        { label: "Packing", description: "Your items are being packed." },
        { label: "On the way", description: "Expected in 2 days." },
        { label: "Delivered" },
      ]}
    />
  );
}
