import { Alert } from "narasphere-ui";

export default function AlertVariants() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Alert variant="info" title="Heads up">
        A new version is available. Reload the page to update.
      </Alert>
      <Alert variant="success" title="Payment received">
        Your invoice was marked as paid.
      </Alert>
      <Alert variant="warning" title="Storage almost full">
        You have used 92% of your plan.
      </Alert>
      <Alert variant="danger" title="Could not save">
        Check your connection and try again.
      </Alert>
    </div>
  );
}
