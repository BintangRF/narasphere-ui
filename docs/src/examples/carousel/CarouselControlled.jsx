import { useState } from "react";
import { Button, Carousel } from "narasphere-ui";

const steps = ["Cart", "Address", "Payment", "Done"];

export default function CarouselControlled() {
  const [index, setIndex] = useState(0);
  return (
    <div className="grid max-w-md gap-3">
      <Carousel
        label="Checkout"
        index={index}
        onIndexChange={setIndex}
        showDots={false}
      >
        {steps.map((name) => (
          <div
            key={name}
            className="grid h-32 place-items-center bg-(--ui-bg-subtle)"
          >
            <strong>{name}</strong>
          </div>
        ))}
      </Carousel>
      <div className="flex flex-wrap gap-2">
        {steps.map((name, i) => (
          <Button
            key={name}
            variant={i === index ? "primary" : "outline"}
            onClick={() => setIndex(i)}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  );
}
