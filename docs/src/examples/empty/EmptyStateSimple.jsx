import { EmptyState } from "narasphere-ui";

export default function EmptyStateSimple() {
  return (
    <EmptyState
      title='No results for "zebra"'
      description="Check the spelling or try a shorter word."
    />
  );
}
