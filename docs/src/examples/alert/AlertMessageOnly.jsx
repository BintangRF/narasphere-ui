import { Alert } from "narasphere-ui";

export default function AlertMessageOnly() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Alert>Changes are saved automatically.</Alert>
      <Alert variant="warning" icon={false}>
        This report only shows data from the last 30 days.
      </Alert>
    </div>
  );
}
