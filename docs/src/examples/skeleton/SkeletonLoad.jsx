import { useState } from "react";
import { Avatar, Button, Skeleton } from "narasphere-ui";

export default function SkeletonLoad() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div
        aria-busy={loading}
        className="flex items-center gap-4 rounded-lg border border-(--ui-border-subtle) p-4"
      >
        {loading ? (
          <>
            <Skeleton circle />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </>
        ) : (
          <>
            <Avatar name="Ada Lovelace" />
            <div>
              <p className="m-0 text-sm font-medium text-(--ui-fg)">
                Ada Lovelace
              </p>
              <p className="m-0 text-xs text-(--ui-fg-muted)">Mathematician</p>
            </div>
          </>
        )}
      </div>
      <Button variant="outline" onClick={() => setLoading((v) => !v)}>
        {loading ? "Show the content" : "Show the skeleton"}
      </Button>
    </div>
  );
}
