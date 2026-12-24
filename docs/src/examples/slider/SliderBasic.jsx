import { useState } from "react";
import { Slider } from "narasphere-ui";

export default function SliderBasic() {
  const [volume, setVolume] = useState(60);

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Slider
        label="Volume"
        value={volume}
        onChange={setVolume}
        formatValue={(v) => `${v}%`}
      />
      <Slider label="Opacity" min={0} max={1} step={0.05} defaultValue={0.8} />
      <Slider label="Disabled" defaultValue={30} disabled />
    </div>
  );
}
