import { Textarea } from "narasphere-ui";

export default function TextareaAutoResize() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        label="Notes"
        rows={2}
        autoResize
        placeholder="Keep typing, the box grows with the text."
      />
    </div>
  );
}
