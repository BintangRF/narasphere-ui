import { Carousel } from "narasphere-ui";

const slides = [
  ["Orders", "128 new this week"],
  ["Revenue", "Up 12% on last month"],
  ["Stock", "4 items below the minimum"],
];

export default function CarouselAutoplay() {
  return (
    <Carousel label="Highlights" autoPlay interval={4000} className="max-w-md">
      {slides.map(([title, text]) => (
        <div
          key={title}
          className="grid h-40 content-center gap-1 bg-(--ui-bg-subtle) p-6 text-center"
        >
          <strong>{title}</strong>
          <span>{text}</span>
        </div>
      ))}
    </Carousel>
  );
}
