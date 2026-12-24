import { Tabs } from "narasphere-ui";

const icon = (path) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);

const text = (children) => (
  <p className="m-0 text-sm text-(--ui-fg-muted)">{children}</p>
);

export default function TabsPills() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        variant="pills"
        label="Project"
        items={[
          {
            value: "overview",
            label: "Overview",
            icon: icon("M3 12 12 3l9 9M5 10v10h14V10"),
            content: text("A summary of the project."),
          },
          {
            value: "files",
            label: "Files",
            icon: icon("M14 2H6a2 2 0 0 0-2 2v16h16V8ZM14 2v6h6"),
            content: text("Every file of the project."),
          },
          {
            value: "archive",
            label: "Archive",
            disabled: true,
            content: text("Not available yet."),
          },
        ]}
      />
    </div>
  );
}
