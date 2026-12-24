import { Input, Tabs } from "narasphere-ui";

export default function TabsBasic() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        label="Settings"
        items={[
          {
            value: "account",
            label: "Account",
            content: <Input label="Display name" defaultValue="Ada" />,
          },
          {
            value: "billing",
            label: "Billing",
            content: (
              <p className="m-0 text-sm text-(--ui-fg-muted)">
                Your plan renews on the first of every month.
              </p>
            ),
          },
          {
            value: "team",
            label: "Team",
            content: (
              <p className="m-0 text-sm text-(--ui-fg-muted)">
                Invite people to work with you.
              </p>
            ),
          },
        ]}
      />
    </div>
  );
}
