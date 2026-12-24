import { Button, Divider } from "narasphere-ui";

export default function DividerBasic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Button>Continue with email</Button>
      <Divider label="or" />
      <Button variant="outline">Continue with Google</Button>
      <Divider />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        A divider with no label is a plain line.
      </p>
    </div>
  );
}
