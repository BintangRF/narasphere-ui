import { Skeleton } from "narasphere-ui";

export default function SkeletonCard() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-sm items-start gap-4 rounded-lg border border-(--ui-border-subtle) p-4"
    >
      <Skeleton circle className="size-12 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton lines={3} />
      </div>
    </div>
  );
}
