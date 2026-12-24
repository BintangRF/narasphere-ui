# Narasphere UI

Reusable React UI components, styled with Tailwind CSS and themeable with CSS variables.

- Works with React 18 and 19
- Ships its own CSS. Your app does **not** need Tailwind installed
- No CSS reset, so it won't restyle the rest of your app
- Zero runtime dependencies besides React. Every component is built in-house
- TypeScript types are included (`narasphere-ui` and `narasphere-ui/form`), checked against every docs example
- Every input works with React Hook Form and Zod
- Light and dark theme built in
- Safe to import in Next.js (App Router): every file ships with `"use client"`

## Installation

```bash
npm install narasphere-ui
```

`react` and `react-dom` (>= 18) are peer dependencies. Your project must already have them.

## Usage

Import the stylesheet once, for example in `main.jsx`:

```jsx
import "narasphere-ui/style.css";
```

Then use the components:

```jsx
import { Button, Input, Card } from "narasphere-ui";

export default function App() {
  return (
    <Card
      title="Sign in"
      description="Enter your account details."
      footer={<Button type="submit">Sign in</Button>}
    >
      <Input label="Email" type="email" placeholder="you@example.com" required />
      <Input label="Password" type="password" />
    </Card>
  );
}
```

## Components

| Group | Components |
| --- | --- |
| Core | `Button`, `Card`, `Field`, `ThemeProvider`, `ThemeToggle`, `useTheme`, `ErrorBoundary`, `withErrorBoundary`, `setErrorHandler` |
| Feedback | `Alert`, `Dialog`, `dialog`, `Toaster`, `toast`, `Tour` |
| Display | `Stat`, `DescriptionList`, `Badge`, `Indicator`, `TimeAgo`, `Barcode`, `QRCode`, `FilePreview`, `Timeline`, `Avatar`, `AvatarGroup`, `Kbd`, `Divider`, `Skeleton`, `EmptyState`, `Spinner`, `Progress`, `Tooltip`, `Popover`, `CopyButton`, `DropdownMenu`, `Carousel`, `Splitter`, `Sortable`, `Kanban` |
| Charts | `Sparkline`, `BarChart`, `DonutChart` (and `Progress` with `shape="circle"`) |
| Navigation | `Tabs`, `Breadcrumb`, `Link`, `Pagination`, `NavMenu`, `AppShell`, `CommandPalette`, `TreeView`, `PageHeader`, `Stepper`, `Accordion` |
| Inputs | `Input`, `PasswordInput`, `Textarea`, `NumberInput`, `CurrencyInput`, `SearchInput`, `TagInput`, `OTPInput`, `PhoneInput`, `FileUpload`, `InlineEdit`, `SignaturePad`, `Scanner`, `useKeyboardScanner` |
| Dropdowns | `Select`, `SelectDropdown`, `SearchSelect`, `MultiSelect`, `TreeSelect` |
| Selection controls | `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `SegmentedControl`, `TransferList` |
| Sliders & rating | `Slider`, `RangeSlider`, `Rating` |
| Date & time | `Calendar`, `DatePicker`, `DateRangePicker`, `TimePicker`, `Scheduler` |
| Tables | `Table` (`TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption`), `DataTable`, `dateRangeFilter`, `multiSelectFilter` |

`Alert` is a message with a status, part of the page. `Dialog` is a modal window (focus trap, Escape, scroll lock). Toasts are short messages that close by themselves. None of them needs state of your own: dialogs open by `id` from anywhere, and for toasts you mount `<Toaster />` once near the root of your app, then call `toast.success("Saved")`:

```jsx
import { Toaster, toast, Dialog, dialog, Alert, Button } from "narasphere-ui";

<Toaster position="top-right" />             // once, inside ThemeProvider
toast.success("Changes saved");              // anywhere, even outside React
toast.error("Offline", { position: "bottom-left", timer: true });

<Dialog id="invite" title="Invite your team">...</Dialog>
<Button onClick={() => dialog.open("invite")}>Invite</Button>

<Alert variant="danger" title="Could not save">...</Alert>   // takes room in the page
```

`CurrencyInput` formats while typing (`1,500,000.50`): thousands use `,`, decimals use `.`, and the number of decimals is set with the `decimals` prop. Its value is a plain number.

## Forms

`narasphere-ui/form` wraps React Hook Form: one `<Form>`, one form field per input and a schema.

```bash
npm install react-hook-form zod   # only needed if you use narasphere-ui/form
```

```jsx
import { z } from "zod";
import { Form, FormInput, FormCurrencyInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  email: z.email("Enter a valid email"),
  salary: z.number({ error: "Salary is required" }),
});

<Form schema={schema} defaultValues={{ email: "", salary: null }} onSubmit={save}>
  <FormInput name="email" label="Email" />
  <FormCurrencyInput name="salary" label="Salary" />
  <FormSubmit loadingText="Saving…">Save</FormSubmit>
</Form>
```

- Every input has a form version: `FormInput`, `FormCurrencyInput`, `FormDatePicker`, `FormMultiSelect`… It takes the same props plus `name`, shows the error message, focuses the first invalid field and returns typed values (numbers, `Date`, arrays).
- `schema` accepts any Standard Schema library (Zod, Valibot, ArkType). For others, pass a React Hook Form `resolver`.
- Custom components: `<FormField name="x" render={({ field, error }) => …} />`, or `createFormField()` for a reusable version.
- Also available: `FormSubmit`, `FormReset`, `FormRootError` (server errors via `form.setError("root", …)`).

**Don't want React Hook Form or Zod?** The inputs from `narasphere-ui` are regular components (`value`, `onChange`, `error`), so they work with plain state, Formik, TanStack Form or any validator. Use `null` (or `[]` for arrays) as the empty value. The `required` prop only shows the asterisk.

## Error handling

Every component has its own error boundary. If one crashes while rendering (bad prop, logic bug, unexpected data), only that component shows a small "could not be displayed / Try again" message and the rest of the page keeps working.

```jsx
import { setErrorHandler, ErrorBoundary } from "narasphere-ui";

setErrorHandler((error, info) => reportToSentry(error, info)); // info.component = "DatePicker"

<DatePicker errorFallback={<p>Calendar unavailable</p>} />      // custom fallback per component
<ErrorBoundary name="Chart"><MyChart /></ErrorBoundary>         // protect your own components
```

Error boundaries catch render errors only, not errors inside event handlers or async code.

## Theming

Three ways, from one component to the whole app.

### One component: the color prop

Add `color` to a component. Any CSS color works. Hover and text colors follow (text is picked for contrast, so a light yellow gets dark text), in light and dark.

```jsx
<Button color="#8b5cf6">Save</Button>
<Input color="teal" label="Email" />
<Card color="#e11d48">...</Card>   {/* the buttons and inputs inside follow */}
```

It works on every component with an accent. `Kbd`, `Divider` and `Skeleton` have no color.

Any CSS color works: a name (`teal`, `tomato`), a hex (`#7c3aed`), `rgb()`, `hsl()`, `oklch()`, or your own CSS variable (`var(--brand)`). A name is one of the standard CSS colors, not a Tailwind name: `teal` is `#008080`, and `blue-500` is not a color. A value that is not a color shows no color at all, so check the spelling.

A `color` is the same in light and dark. For two colors, use `light-dark(light, dark)`:

```jsx
<Button color="light-dark(#284062, #8aa8dd)">Save</Button>
```

It needs a browser with `light-dark()` (2024 or newer). In an older one the component shows no color, so use the CSS variables below there.

### The whole app: CSS variables

Put this in your CSS and change the values. It wins whether it loads before or after `narasphere-ui/style.css`.

```css
:root {
  --ui-primary: #284062;
}

[data-theme="dark"] {
  --ui-primary: #4a6aa6;
}
```

The first block is light mode and the second one is dark mode. These are the default values. One variable is enough for the brand color: the hover, the soft highlight and the text on a primary background (white or black, for contrast) are computed from `--ui-primary`.

| Variables | Controls |
| --- | --- |
| `--ui-primary` | Brand color. Hover, soft and text colors (`--ui-primary-hover`, `--ui-primary-soft`, `--ui-primary-fg`) follow the brand color: set them only to pick a different color |
| `--ui-bg`, `--ui-bg-muted`, `--ui-bg-subtle`, `--ui-bg-strong` | Surfaces: controls and cards, disabled, hover and chips, tracks and dividers |
| `--ui-fg`, `--ui-fg-label`, `--ui-fg-muted`, `--ui-fg-subtle` | Text: main, labels, hints, placeholders and icons |
| `--ui-border`, `--ui-border-subtle` | Control borders, and card and popover borders |
| `--ui-danger`, `--ui-info`, `--ui-success`, `--ui-warning` | Error text and borders, and the colors of `Alert` and `Toast` |
| `--ui-scroll-thumb`, `--ui-scroll-thumb-hover` | Scrollbar thumb |

Use the same variables in your own markup, e.g. `bg-(--ui-bg) text-(--ui-fg)`, so it follows the theme. On a plain wrapper element, add the `data-ui-color` attribute next to `--ui-primary` to re-theme one section (the `color` prop does this for you). `Alert`, `Toast`, `Badge`, `Progress` and `Spinner` also read `--ui-status` for one component: `.promo { --ui-status: #8b5cf6 }`.

### Light and dark mode

Wrap your app in `ThemeProvider` and add a `ThemeToggle`:

```jsx
import { ThemeProvider, ThemeToggle } from "narasphere-ui";

<ThemeProvider defaultTheme="system">
  <ThemeToggle />            {/* or variant="segmented" for Light / Dark / System */}
  <App />
</ThemeProvider>
```

The provider sets `data-theme="light|dark"` (and the `dark` class) on `<html>`, remembers the choice and follows the OS in `system` mode. `data-theme="dark"` also works on any wrapper element to make just one section dark. Read or change the theme with `useTheme()`.

## Customizing

Theming is for colors. Everything else (size, height, width, thickness, spacing, corners) is a class, on one component. One rule for every component:

- `className` goes to the component itself, the part you see: the button, the bordered box of an input, the box of a checkbox, the track of a switch, the bar of a slider, the row of stars of a rating.
- `wrapperClassName` goes to the whole field (label, box and hint). Every field has it.

```jsx
<Input label="Email" wrapperClassName="max-w-xs" />       // the whole field is narrower
<Input label="Email" className="h-14 border-2 text-lg" />  // the box is taller, thicker, bigger
<Button className="h-12 px-8 text-base">Larger</Button>
<Checkbox label="Remember me" className="size-6" />
<Switch className="h-8 w-14" />
<Slider className="h-3" />
<Rating className="text-4xl" />
<Avatar name="Ada Lovelace" className="size-16 text-xl" />
```

There is no `size` prop and no CSS variable for a size: the CSS variables are for colors only. A component already has one size, set inside it, so it is ready to use as it is. It is responsive: a step smaller below `40rem` (phones) and the standard size from there up. Every size is in `rem`, so it follows the root font size and the browser's font-size setting.

The build gives the library's plain utilities a specificity of 0, so a class from your app (plain CSS, CSS modules, Tailwind v3 or v4) or a `:root { --ui-primary: ... }` rule wins whether it loads before or after `narasphere-ui/style.css`, with no `!important`. Hover, focus, checked and disabled rules keep their own specificity, so a color class changes the normal state only: use `color` or the variables for colors.

A field has a fixed height, so use `h-*` to make it taller or shorter. `TagInput` and `MultiSelect` grow with their tags: use `min-h-*` for their smallest height.

The corner radius is fixed (`0.5rem`) and has no CSS variable. To change one component, put a rounded class in its `className`, for example `<Button className="rounded-full">` or `<Input className="rounded-none">`.

Some components are made of many parts (the options of a group, the boxes of `OTPInput`). Their `className` is the container, and Tailwind's child selector changes every part: `<CheckboxGroup className="[&_input]:size-6">`, `<OTPInput className="[&>*]:h-16 [&>*]:w-14">`.

The label, the hint and the popovers (an open list, a calendar) cannot be styled one by one from outside: their colors come from the variables and the `color` prop.

The documentation site has the full explanation on its Customizing page.
