import { useState } from "react";
import { NumberInput } from "narasphere-ui";

export default function NumberDecimal() {
  const [rating, setRating] = useState(4.5);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <NumberInput
        label="Rating"
        min={0}
        max={5}
        step={0.5}
        value={rating}
        onChange={setRating}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {rating === null ? "empty" : rating}
      </p>
    </div>
  );
}
