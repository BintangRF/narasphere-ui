import { Button } from "narasphere-ui";

export default function ButtonDisabled() {
  return (
    <>
      <Button disabled>Primary</Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
    </>
  );
}
