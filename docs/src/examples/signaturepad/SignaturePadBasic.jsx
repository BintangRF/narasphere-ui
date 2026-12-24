import { useState } from "react";
import { SignaturePad } from "narasphere-ui";

export default function SignaturePadBasic() {
  const [image, setImage] = useState(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SignaturePad label="Delivery signature" onChange={setImage} />
      <div className="text-sm text-(--ui-fg-muted)">
        {image ? (
          <img
            src={image}
            alt="The signature as an image"
            className="h-16 rounded border border-solid border-(--ui-border) bg-white"
          />
        ) : (
          "Nothing signed yet."
        )}
      </div>
    </div>
  );
}
