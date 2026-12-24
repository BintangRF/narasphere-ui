import { useEffect, useState } from "react";
import { Button, Skeleton } from "narasphere-ui";

const rows = [
  ["INV-1001", "Ada Lovelace", "30 Dec", "1,200"],
  ["INV-1002", "Grace Hopper", "02 Jan", "860"],
  ["INV-1003", "Alan Turing", "05 Jan", "2,450"],
];

// columns and rows make a grid of bars, the shape of a table that is loading.
export default function SkeletonTable() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, [loading]);

  return (
    <div className="grid w-full max-w-lg gap-3" aria-busy={loading}>
      {loading ? (
        <Skeleton columns={4} rows={3} />
      ) : (
        <div className="grid grid-cols-4 gap-x-4 gap-y-3 text-sm">
          {rows.flat().map((cell, i) => (
            <span key={i} className="truncate">
              {cell}
            </span>
          ))}
        </div>
      )}
      <div>
        <Button variant="outline" onClick={() => setLoading(true)}>
          Load again
        </Button>
      </div>
    </div>
  );
}
