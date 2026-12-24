import { useState } from "react";
import { Rating } from "narasphere-ui";

export default function RatingBasic() {
  const [value, setValue] = useState(3);

  return (
    <Rating
      label="Your rating"
      labelAside={`${value} of 5`}
      value={value}
      onChange={setValue}
    />
  );
}
