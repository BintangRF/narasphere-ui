import { useState } from "react";
import { Splitter } from "narasphere-ui";

export default function SplitterVertical() {
  const [position, setPosition] = useState(40);

  return (
    <div className="grid gap-2">
      <Splitter
        direction="vertical"
        className="h-64 rounded-lg border"
        position={position}
        onPositionChange={setPosition}
      >
        <div className="p-3">The list</div>
        <div className="p-3">The preview</div>
      </Splitter>
      <span>The top panel is {Math.round(position)}% of the height.</span>
    </div>
  );
}
