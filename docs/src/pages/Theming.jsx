import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import RefTable from "../components/RefTable";
import { withCommonProps } from "../components/commonProps";
import { hookReturn, providerProps, toggleProps } from "../content/themeApi";
import {
  brandVariables,
  statusVariables,
  surfaceVariables,
} from "../content/themeVariables";
import { getExample } from "../examples";

function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}

// One page for everything about colors and light / dark mode: the color prop,
// the CSS variables and the theme provider.
export default function Theming() {
  return (
    <>
      <h1>Theming</h1>
      <p className="lead">
        Change colors and light or dark mode. Find your case:
      </p>
      <ul>
        <li>
          <a href="#/theming#color-prop">One component</a>: the{" "}
          <Code>color</Code> prop.
        </li>
        <li>
          <a href="#/theming#global">The whole app</a>: one CSS variable.
        </li>
        <li>
          <a href="#/theming#scoped">One section of the page</a>: a wrapper with
          its own theme or brand color.
        </li>
        <li>
          <a href="#/theming#dark-mode">Light and dark mode</a>:{" "}
          <Code>ThemeProvider</Code> and <Code>ThemeToggle</Code>.
        </li>
        <li>
          <a href="#/theming#variables">All variables</a>: every CSS variable
          and its default, in one place.
        </li>
      </ul>
      <p>
        Theming is about <strong>colors</strong>, with two tools: the{" "}
        <Code>color</Code> prop and CSS variables. For size, height, width or
        thickness use <Code>className</Code> instead, see{" "}
        <a href="#/customizing">Customizing</a>.
      </p>

      <h2 id="color-prop">One component: the color prop</h2>
      <p>
        Add <Code>color</Code> to a component. Any CSS color works. Hover and
        text colors follow.
      </p>
      <CodeBlock
        language="jsx"
        code={`<Button color="#8b5cf6">Save</Button>
<Input color="teal" label="Email" />
<Card color="#e11d48">...</Card>   {/* the buttons and inputs inside follow */}`}
      />
      <Example path="theming/ColorPerComponent" />
      <p>
        It works on every component with an accent. On a <Code>Card</Code>,{" "}
        <Code>Dialog</Code> or <Code>Accordion</Code> it colors everything
        inside. The danger button stays red, and <Code>Kbd</Code>,{" "}
        <Code>Divider</Code> and <Code>Skeleton</Code> have no color.
      </p>

      <h3 id="color-values">Which colors can I use?</h3>
      <p>Any CSS color, written the way you like. These all work:</p>
      <RefTable
        columns={["Format", "Examples"]}
        rows={[
          [
            "Name",
            <>
              <Code>teal</Code>, <Code>tomato</Code>, <Code>gold</Code>,{" "}
              <Code>rebeccapurple</Code>
            </>,
          ],
          [
            "Hex",
            <>
              <Code>#7c3aed</Code>, <Code>#0f8</Code>
            </>,
          ],
          [
            "rgb and hsl",
            <>
              <Code>rgb(13 148 136)</Code>, <Code>hsl(262 83% 58%)</Code>
            </>,
          ],
          ["oklch", <Code key="oklch">oklch(0.7 0.19 45)</Code>],
          [
            "Your own name",
            <>
              <Code>var(--sunset)</Code>, a CSS variable you define
            </>,
          ],
        ]}
      />
      <Example path="theming/ColorValues" />
      <ul>
        <li>
          A name is one of the standard CSS colors (about 140, see{" "}
          <a
            href="https://developer.mozilla.org/en-US/docs/Web/CSS/named-color"
            target="_blank"
            rel="noreferrer"
          >
            the full list
          </a>
          ), not a Tailwind name. <Code>teal</Code> is <Code>#008080</Code>, and{" "}
          <Code>blue-500</Code> is not a color.
        </li>
        <li>
          A value that is not a color shows no color at all (the component looks
          transparent), so check the spelling.
        </li>
        <li>
          For a brand color, a hex or <Code>oklch()</Code> looks the same
          everywhere. For your own names, write{" "}
          <Code>{"--sunset: oklch(0.7 0.19 45)"}</Code> in your CSS, then{" "}
          <Code>{'color="var(--sunset)"'}</Code>.
        </li>
      </ul>

      <h3 id="color-per-theme">A color for light and a color for dark</h3>
      <p>
        A <Code>color</Code> is used as it is in both themes. For two colors,
        write <Code>light-dark(light, dark)</Code>. Switch the theme in the
        header to see it.
      </p>
      <CodeBlock
        language="jsx"
        code={`<Button color="light-dark(#284062, #8aa8dd)">Save</Button>`}
      />
      <Example path="theming/ColorLightDark" />
      <p>
        It needs a browser from 2024 or newer. In an older one, use the CSS
        variables below.
      </p>

      <h2 id="global">The whole app: CSS variables</h2>
      <p>
        Put this in your own CSS and change the values. It wins whether it loads
        before or after <Code>narasphere-ui/style.css</Code>.
      </p>
      <CodeBlock
        language="css"
        title="src/index.css"
        code={`:root {
  --ui-primary: #284062;
}

[data-theme="dark"] {
  --ui-primary: #4a6aa6;
}`}
      />
      <p>
        The first block is light mode and the second one is dark mode. These are
        the default values. Hover, soft and text colors follow{" "}
        <Code>--ui-primary</Code>, so this one variable is the brand color.
        Surfaces, text, borders and status colors have variables too, see{" "}
        <a href="#/theming#variables">All variables</a>.
      </p>

      <h2 id="scoped">One section of the page</h2>
      <p>
        <Code>data-theme</Code> works on any element, so one section can be dark
        while the page is light. No provider is needed.
      </p>
      <CodeBlock
        language="jsx"
        code={`<div data-theme="dark" className="bg-(--ui-bg) p-6">
  <Input label="Name" />
  <Button>Save</Button>
</div>`}
      />
      <Example path="theme/ScopedTheme" />
      <p>
        For a different brand color in one section, set{" "}
        <Code>--ui-primary</Code> on the wrapper and add{" "}
        <Code>data-ui-color</Code> (the <Code>color</Code> prop does this for
        you):
      </p>
      <Example path="theming/ThemeScoped" />
      <p>
        <Code>Dialog</Code> is drawn in <Code>document.body</Code>, so a theme
        set on a wrapper does not reach it. Pass the wrapper as its{" "}
        <Code>container</Code> prop.
      </p>

      <h2 id="dark-mode">Light and dark mode</h2>
      <p>
        Wrap your app in <Code>ThemeProvider</Code> and put a{" "}
        <Code>ThemeToggle</Code> anywhere inside it.
      </p>
      <CodeBlock
        title="src/main.jsx"
        code={`import { ThemeProvider, ThemeToggle } from "narasphere-ui";

<ThemeProvider defaultTheme="system">
  <ThemeToggle />
  <App />
</ThemeProvider>`}
      />
      <p>
        It remembers the choice and, in <Code>system</Code>, follows the OS. The
        toggle in the header of this site is the same component.
      </p>
      <Example path="theme/ThemeToggleIcon" />
      <p>
        Use <Code>variant=&quot;segmented&quot;</Code> to offer System as well.
      </p>
      <Example path="theme/ThemeToggleSegmented" />

      <h3 id="use-theme">useTheme()</h3>
      <p>Read the theme, or build your own switcher.</p>
      <Example path="theme/UseThemeExample" />

      <h3 id="no-flash">No flash on load</h3>
      <p>
        A dark-mode user may see the light theme for a moment. Put this in the{" "}
        <Code>{"<head>"}</Code> of <Code>index.html</Code> to apply the saved
        theme first:
      </p>
      <CodeBlock
        language="markup"
        title="index.html"
        code={`<head>
  <script>
    (function(){try{var t=localStorage.getItem("narasphere-theme")||"system";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var r=document.documentElement;r.setAttribute("data-theme",t);r.style.colorScheme=t;if(t==="dark")r.classList.add("dark");}catch(e){}})();
  </script>
</head>`}
      />
      <p>
        With a custom <Code>storageKey</Code>, make the script with{" "}
        <Code>getThemeScript(storageKey)</Code>.
      </p>
      <Callout title="Tailwind's dark: variant">
        <p>
          The provider also adds the <Code>dark</Code> class to{" "}
          <Code>{"<html>"}</Code>. With Tailwind v4, add{" "}
          <Code>{"@custom-variant dark (&:where(.dark, .dark *));"}</Code> to
          your CSS and <Code>dark:bg-slate-900</Code> follows the same toggle.
        </p>
      </Callout>

      <h2 id="variables">All variables</h2>
      <p>
        Components only read these variables. Defaults are shown as{" "}
        <em>light / dark</em>. To change one, set it the way shown in{" "}
        <a href="#/theming#global">The whole app</a>. Use them in your own
        markup too, for example <Code>bg-(--ui-bg)</Code> and{" "}
        <Code>text-(--ui-fg)</Code>, so it follows the theme.
      </p>
      <p>
        The variables are for <strong>color only</strong>. There is none for a
        size, a width, a thickness or a corner. Those are set inside each
        component (and are already responsive), and you change one with{" "}
        <Code>className</Code>. See{" "}
        <a href="#/customizing#sizes">Customizing</a>.
      </p>

      <h3 id="brand">Brand</h3>
      <p>
        Set only <Code>--ui-primary</Code>. The other three are computed from
        it, so set them only to choose a different color.
      </p>
      <PropsTable rows={brandVariables} nameLabel="Variable" />

      <h3 id="colors">Surface, text and border</h3>
      <p>The neutral colors that every component is drawn with.</p>
      <PropsTable rows={surfaceVariables} nameLabel="Variable" />

      <h3 id="status">Status colors</h3>
      <p>
        Alert, Toast, Badge, Progress and Spinner use these. Change them for the
        whole app, or give one component its own color.
      </p>
      <PropsTable rows={statusVariables} nameLabel="Variable" />
      <CodeBlock
        language="css"
        title="Every alert and toast"
        code={`:root {
  --ui-info: #0891b2;
}

[data-theme="dark"] {
  --ui-info: #22d3ee;
}`}
      />
      <CodeBlock
        language="jsx"
        title="Only the toasts, or one component"
        code={`<Toaster style={{ "--ui-success": "#0d9488" }} />

<Alert color="#8b5cf6" title="New feature" />
toast("Saved", { color: "teal" });`}
      />

      <h2 id="props">API</h2>
      <h3 id="provider-props">ThemeProvider</h3>
      <PropsTable rows={providerProps} />
      <h3 id="toggle-props">ThemeToggle</h3>
      <PropsTable rows={withCommonProps("ThemeToggle", toggleProps)} />
      <h3 id="hook">useTheme() returns</h3>
      <PropsTable rows={hookReturn} />
    </>
  );
}
