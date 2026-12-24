import { CopyButton } from "narasphere-ui";

export default function CopyButtonBasic() {
  return (
    <CopyButton value="npm install narasphere-ui" copiedText="Copied!">
      Copy command
    </CopyButton>
  );
}
