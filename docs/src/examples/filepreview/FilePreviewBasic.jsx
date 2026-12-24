import { useMemo, useState } from "react";
import { FilePreview, SegmentedControl } from "narasphere-ui";
import { sampleOptions, samples } from "./samples";

// The sample files are made in the browser (samples.js), so the example needs
// no server. In your app, `file` is a File from an input or a request, or you
// give `src` an address.
export default function FilePreviewBasic() {
  const [kind, setKind] = useState("docx");
  const file = useMemo(() => samples[kind](), [kind]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <SegmentedControl
        label="Sample file"
        options={sampleOptions}
        value={kind}
        onChange={setKind}
      />
      <FilePreview file={file} toolbar />
    </div>
  );
}
