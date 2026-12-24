import { Alert, Button } from "narasphere-ui";

export default function AlertAction() {
  return (
    <div className="w-full max-w-xl">
      <Alert
        variant="warning"
        title="Your trial ends in 3 days"
        action={
          <>
            <Button>Upgrade</Button>
            <Button variant="outline">Remind me later</Button>
          </>
        }
      >
        Upgrade now to keep your projects and your team.
      </Alert>
    </div>
  );
}
