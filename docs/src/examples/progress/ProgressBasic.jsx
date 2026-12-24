import { Progress } from "narasphere-ui";

export default function ProgressBasic() {
  return (
    <div className="w-full max-w-sm">
      <Progress value={64} label="Uploading photos" showValue />
    </div>
  );
}
