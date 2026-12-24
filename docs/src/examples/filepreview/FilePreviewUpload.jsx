import { useState } from "react";
import { FilePreview, FileUpload } from "narasphere-ui";

// Pick a file from your own computer. It is shown in the page and is not sent
// anywhere.
export default function FilePreviewUpload() {
  const [file, setFile] = useState(null);

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <FileUpload
        label="A file to look at"
        hint="A picture, PDF, text, JSON, CSV, Excel (.xlsx) or Word (.docx) file"
        maxFiles={1}
        onChange={([next]) => setFile(next ?? null)}
      />
      {file && <FilePreview file={file} toolbar />}
    </div>
  );
}
