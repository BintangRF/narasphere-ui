import { Textarea } from "narasphere-ui";

export default function TextareaCount() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        label="Bio"
        maxLength={160}
        showCount
        placeholder="Tell us about yourself"
      />
    </div>
  );
}
