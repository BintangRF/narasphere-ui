import { Input, Tabs } from "narasphere-ui";

// Type in the first tab, switch to the second and come back:
// with keepMounted the text is still there.
export default function TabsKeepMounted() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        keepMounted
        label="Draft"
        items={[
          {
            value: "write",
            label: "Write",
            content: <Input label="Title" placeholder="Type something" />,
          },
          { value: "preview", label: "Preview", content: "Nothing to show." },
        ]}
      />
    </div>
  );
}
