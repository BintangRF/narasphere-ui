import { Button, Tooltip } from "narasphere-ui";

export default function TooltipBasic() {
  return (
    <Tooltip content="Save the file">
      <Button>Hover or focus me</Button>
    </Tooltip>
  );
}
