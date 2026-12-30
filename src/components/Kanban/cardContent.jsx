import { Avatar } from "../Avatar/Avatar";
import Badge from "../Badge/Badge";
import { CalendarIcon } from "../../lib/icons";

const isNil = (v) => v === undefined || v === null || v === "";

// A priority is a badge: the known ones have a color, any other text is neutral.
const priorityVariant = { low: "info", medium: "warning", high: "danger" };

const dateText = (value, locale) =>
  value instanceof Date
    ? Number.isNaN(value.getTime())
      ? ""
      : value.toLocaleDateString(locale)
    : value;

/**
 * The design a card has when `renderCard` is not given. It shows what the card
 * has and nothing else: a card with only a `label` is only that text, as
 * always; the other fields add a part each.
 *
 *   title (or label)  the heading
 *   priority          a badge: "low", "medium" and "high" have a color
 *   description       two lines of muted text
 *   tags              badges: a string, or { label, variant }
 *   dueDate           a date with a calendar icon (text, or a Date)
 *   assignee          { name, src } as a small avatar
 */
export function cardContent(card, locale) {
  const title = card.title ?? card.label ?? card.id;
  const tags = Array.isArray(card.tags) ? card.tags : [];
  const due = isNil(card.dueDate) ? "" : dateText(card.dueDate, locale);
  const who = card.assignee;
  const hasMore =
    !isNil(card.description) ||
    !isNil(card.priority) ||
    tags.length > 0 ||
    due !== "" ||
    who;
  if (!hasMore) return title;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 font-medium">{title}</span>
        {!isNil(card.priority) && (
          <Badge
            variant={priorityVariant[card.priority] ?? "neutral"}
            className="shrink-0"
          >
            {card.priority}
          </Badge>
        )}
      </div>
      {!isNil(card.description) && (
        <div className="line-clamp-2 leading-snug text-(--ui-fg-muted) max-sm:text-xs sm:text-xs">
          {card.description}
        </div>
      )}
      {tags.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
          {tags.map((tag, i) => {
            const item = typeof tag === "object" && tag ? tag : { label: tag };
            return (
              <li key={`${item.label}-${i}`} className="m-0">
                <Badge variant={item.variant}>{item.label}</Badge>
              </li>
            );
          })}
        </ul>
      )}
      {(due !== "" || who) && (
        <div className="flex items-center justify-between gap-2">
          {due !== "" ? (
            <span className="inline-flex items-center gap-1 text-(--ui-fg-muted) max-sm:text-xs sm:text-xs">
              <CalendarIcon className="size-3.5 shrink-0" />
              {due}
            </span>
          ) : (
            <span />
          )}
          {who && (
            // The avatar has a size of its own: this wrapper makes it small.
            <span className="inline-flex shrink-0 [&>*]:size-6 [&>*]:text-[0.625rem]">
              <Avatar name={who.name} src={who.src} />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
