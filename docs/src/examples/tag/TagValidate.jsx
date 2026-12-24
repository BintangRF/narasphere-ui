import { TagInput } from "narasphere-ui";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function TagValidate() {
  return (
    <div className="w-full max-w-sm">
      <TagInput
        label="Invite by email"
        placeholder="name@company.com"
        maxTags={5}
        validate={(tag) => isEmail(tag) || `"${tag}" is not a valid email`}
        hint="Paste a comma-separated list to add many at once"
      />
    </div>
  );
}
