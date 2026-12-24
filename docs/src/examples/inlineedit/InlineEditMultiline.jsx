import { InlineEdit } from "narasphere-ui";

export default function InlineEditMultiline() {
  return (
    <InlineEdit
      label="Delivery notes"
      multiline
      defaultValue={"Call the guard first.\nGate B, after 9 am."}
      wrapperClassName="max-w-sm"
    />
  );
}
