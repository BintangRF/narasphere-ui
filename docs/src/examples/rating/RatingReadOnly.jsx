import { Rating } from "narasphere-ui";

export default function RatingReadOnly() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Rating readOnly value={4.3} />
        <span className="text-sm text-(--ui-fg-muted)">4.3 (128 reviews)</span>
      </div>
      <Rating readOnly value={3} />
      <Rating readOnly value={2.5} />
    </div>
  );
}
