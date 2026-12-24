import { useState } from "react";
import { FileUpload } from "narasphere-ui";

export default function FileMultiple() {
  const [files, setFiles] = useState([]);

  return (
    <div className="grid w-full max-w-md gap-2">
      <FileUpload
        label="Attachments"
        accept=".pdf,.docx,image/*"
        multiple
        maxFiles={3}
        maxSize={5 * 1024 * 1024}
        value={files}
        onChange={setFiles}
        onReject={(rejected) => console.log("Rejected:", rejected)}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        {files.length} file(s) selected
      </p>
    </div>
  );
}
