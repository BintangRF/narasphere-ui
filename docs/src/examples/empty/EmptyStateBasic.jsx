import { Button, EmptyState } from "narasphere-ui";

const folder = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </svg>
);

export default function EmptyStateBasic() {
  return (
    <EmptyState
      icon={folder}
      title="No projects yet"
      description="Create your first project to start collecting your work in one place."
      action={
        <>
          <Button>New project</Button>
          <Button variant="outline">Import</Button>
        </>
      }
    />
  );
}
