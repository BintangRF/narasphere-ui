import { useState } from "react";
import { Rating } from "narasphere-ui";

// 10 stars, and allowClear off: the rating cannot go back to 0.
export default function RatingMax() {
  const [value, setValue] = useState(7);

  return (
    <Rating
      label="How likely are you to recommend us?"
      max={10}
      allowClear={false}
      value={value}
      onChange={setValue}
      getLabel={(n, max) => `${n} out of ${max}`}
    />
  );
}
