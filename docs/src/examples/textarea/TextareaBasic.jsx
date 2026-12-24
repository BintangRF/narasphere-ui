import { Textarea } from "narasphere-ui";

export default function TextareaBasic() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        label="Message"
        placeholder="Write your message…"
        hint="We usually reply within a day."
      />
    </div>
  );
}
