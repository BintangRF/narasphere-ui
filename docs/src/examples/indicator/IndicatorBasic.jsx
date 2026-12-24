import { Avatar, Button, Indicator } from "narasphere-ui";

export default function IndicatorBasic() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Indicator content={3} label="unread messages">
        <Button variant="outline">Inbox</Button>
      </Indicator>
      <Indicator content={128} max={99}>
        <Button variant="outline">Orders</Button>
      </Indicator>
      <Indicator label="online" variant="success" placement="bottom-right">
        <Avatar name="Anna Wijaya" />
      </Indicator>
      <Indicator content={0} showZero variant="neutral">
        <Button variant="outline">Drafts</Button>
      </Indicator>
    </div>
  );
}
