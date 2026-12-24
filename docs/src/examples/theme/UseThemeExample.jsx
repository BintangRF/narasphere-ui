import { Button, useTheme } from "narasphere-ui";

export default function UseThemeExample() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <p className="m-0 text-(--ui-fg-muted)">
        Selected: <strong className="text-(--ui-fg)">{theme}</strong> · Showing:{" "}
        <strong className="text-(--ui-fg)">{resolvedTheme}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setTheme("light")}>
          Light
        </Button>
        <Button variant="outline" onClick={() => setTheme("dark")}>
          Dark
        </Button>
        <Button variant="outline" onClick={() => setTheme("system")}>
          System
        </Button>
        <Button onClick={toggleTheme}>Toggle</Button>
      </div>
    </div>
  );
}
