import { Progress } from "narasphere-ui";

export default function ProgressCircle() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <Progress shape="circle" value={72} showValue label="Storage" />
      <Progress
        shape="circle"
        value={35}
        showValue
        variant="warning"
        label="Quota"
      />
      <Progress
        shape="circle"
        value={90}
        showValue
        variant="success"
        className="size-32"
        label="Bigger"
      />
      <Progress shape="circle" aria-label="Loading" />
    </div>
  );
}
