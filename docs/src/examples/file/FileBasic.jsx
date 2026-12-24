import { FileUpload } from "narasphere-ui";

export default function FileBasic() {
  return (
    <div className="w-full max-w-md">
      <FileUpload
        label="Profile photo"
        accept="image/*"
        maxSize={2 * 1024 * 1024}
      />
    </div>
  );
}
