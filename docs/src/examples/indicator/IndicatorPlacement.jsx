import { Avatar, Indicator } from "narasphere-ui";

const places = /** @type {const} */ ([
  "top-right",
  "top-left",
  "bottom-right",
  "bottom-left",
]);

export default function IndicatorPlacement() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      {places.map((placement) => (
        <Indicator
          key={placement}
          placement={placement}
          content="new"
          variant="primary"
        >
          <Avatar name={placement} />
        </Indicator>
      ))}
    </div>
  );
}
