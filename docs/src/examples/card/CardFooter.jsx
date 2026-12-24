import { Button, Card } from "narasphere-ui";

export default function CardFooter() {
  return (
    <Card
      title="Delete project"
      description="This action cannot be undone."
      footer={
        <>
          <Button variant="outline">Cancel</Button>
          <Button variant="danger">Delete</Button>
        </>
      }
      className="w-full max-w-sm"
    >
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        All files, settings and members of <strong>Website Redesign</strong>{" "}
        will be permanently removed.
      </p>
    </Card>
  );
}
