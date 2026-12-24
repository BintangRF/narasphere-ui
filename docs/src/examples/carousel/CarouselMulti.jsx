import { Carousel } from "narasphere-ui";

const cards = ["Sales", "Purchasing", "Inventory", "Finance", "HR", "Projects"];

export default function CarouselMulti() {
  return (
    <Carousel
      label="Modules"
      slidesPerView={{ base: 1, sm: 2, lg: 3 }}
      gap={1}
      loop
      className="max-w-2xl"
    >
      {cards.map((name) => (
        <div
          key={name}
          className="grid h-32 place-items-center bg-(--ui-bg-subtle) text-center"
        >
          <strong>{name}</strong>
        </div>
      ))}
    </Carousel>
  );
}
