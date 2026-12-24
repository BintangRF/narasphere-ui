# Narasphere UI: Development Guide

This guide is for **maintainers**: how the project is organized, how to add components, and how to test and release the package.

For how to **use** the library in an app, see [README.md](README.md).

## Table of Contents

1. [Requirements](#1-requirements)
2. [Getting Started](#2-getting-started)
3. [Project Structure](#3-project-structure)
4. [Conventions](#4-conventions)
5. [Adding a New Component](#5-adding-a-new-component)
6. [Documentation Site](#6-documentation-site)
7. [Build Configuration](#7-build-configuration)
8. [Testing Locally](#8-testing-locally)
9. [Releasing](#9-releasing)
10. [Publishing as a Team](#10-publishing-as-a-team)
11. [Troubleshooting](#11-troubleshooting)
12. [References](#12-references)

---

## 1. Requirements

- Node.js 20 or newer (developed on Node 22)
- npm 10 or newer
- An npm account with **two-factor authentication enabled** (needed only to publish)

## 2. Getting Started

```bash
npm install
npm run docs:dev
```

The documentation site is the main place to develop and try components. Every example there renders the current source in `src/`.

| Script | What it does |
| --- | --- |
| `npm run docs:dev` | Run the documentation site (`docs/`) with live reload |
| `npm run docs:build` | Build the docs into `docs/dist/` (static files, deploy anywhere) |
| `npm run docs:preview` | Preview the built docs |
| `npm run dev` | Open the small playground (`playground/main.jsx`) |
| `npm run build` | Build the library into `dist/` |
| `npm test` | Unit tests of the pure helpers and the guard tests (plain Node, quick) |
| `npm run test:e2e` | Browser tests with Playwright (starts the docs by itself, about 3 minutes) |
| `npm run types` | Rewrite `src/index.d.ts` and `src/form.d.ts` |
| `npm run types:check` | Compile every docs example against those types |
| `npm run size -- --check` | Check the bundle size budgets |
| `npm pack` | Create `narasphere-ui-<version>.tgz` for local testing |

## 3. Project Structure

```
narasphere-ui/
├── src/                        # Library source (what gets published)
│   ├── components/
│   │   ├── Button/
│   │   │   ├── Button.jsx
│   │   │   └── index.js        # export { default } from "./Button";
│   │   ├── Field/              # Label + hint + error wrapper used by every input
│   │   ├── Theme/              # ThemeProvider, ThemeToggle, useTheme (light / dark)
│   │   ├── ErrorBoundary/      # ErrorBoundary + withErrorBoundary (wraps every component)
│   │   ├── SelectDropdown/     # Also contains SelectBase (engine for all dropdowns)
│   │   ├── DatePicker/         # Also contains PickerShell (trigger + popover)
│   │   └── …                   # One folder per component
│   ├── form/                   # narasphere-ui/form: Form, FormInput…, FormField, FormSubmit (separate entry)
│   ├── lib/                    # Shared internals (not exported as components)
│   │   ├── cn.js               # Class name joiner
│   │   ├── styles.js           # Shared class strings: frame, sizes, popover, chip…
│   │   ├── hooks.js            # useControllableState, useMergedRef, usePlacement…
│   │   ├── icons.jsx           # Inline SVG icons
│   │   ├── currency.js         # CurrencyInput formatting and caret logic
│   │   └── date.js             # Date helpers for Calendar / pickers
│   ├── styles/index.css        # Tailwind entry + theme CSS variables
│   └── index.js                # Public exports
├── scripts/size.mjs            # Bundle size check (npm run size)
├── docs/                       # Documentation site (not published)
├── playground/                 # Quick scratch page for `npm run dev`
├── dist/                       # Build output (generated)
├── vite.config.js              # Library build
├── CHANGELOG.md                # What changed in each version
├── README.md                   # For library users (shown on npmjs.com)
└── DEVELOPMENT.md              # This file
```

## 4. Conventions

### Code formatting

- Code is formatted with [Prettier](https://prettier.io) using its default style (no custom options, see `.prettierrc.json`). It covers JS, JSX, CSS, JSON and HTML. Markdown files are not formatted.
- Run `npm run format` to fix every file, or `npm run format:check` to only list the files that differ. Turn on "Format on save" with the Prettier extension in your editor.
- Formatting must not move the `/* @__PURE__ */` comments, because bundlers rely on them to tree-shake. After a large reformat, run `npm run build` and `npm run size -- --check`.

### Styling

- Use **Tailwind CSS v4 syntax**: `bg-(--ui-primary)`, `border-(--ui-border)`, `font-[inherit]`, `outline-hidden`. Do not use v3 forms like `bg-[var(--ui-primary)]`.
- **Never hard-code colors** (`bg-white`, `text-gray-900`, `border-gray-300`…). Use the theme tokens defined in `src/styles/index.css`, otherwise the component breaks in dark mode:

  | Token | Use for |
  | --- | --- |
  | `--ui-bg`, `--ui-bg-muted`, `--ui-bg-subtle`, `--ui-bg-strong` | Surface, disabled, hover / chips, tracks / dividers |
  | `--ui-fg`, `--ui-fg-label`, `--ui-fg-muted`, `--ui-fg-subtle` | Text, labels, hints, placeholders / icons |
  | `--ui-border`, `--ui-border-subtle` | Control borders, card / popover borders |
  | `--ui-scroll-thumb`, `--ui-scroll-thumb-hover` | Scrollbar thumb, thumb while hovered |
  | `--ui-primary`, `--ui-primary-hover`, `--ui-primary-soft`, `--ui-danger` | Brand, soft brand background (selected range) and error colors |
  | `--ui-primary-fg`, `--ui-danger-fg` | Text and icons on a primary or danger background |
  | `--ui-info`, `--ui-success`, `--ui-warning` | Icon, border and tint of Alert and Toast. Danger uses `--ui-danger`. Components do not read these directly: see `--ui-status` below |
  | `--ui-overlay` | Backdrop behind a Dialog |

  Example: `bg-(--ui-bg) text-(--ui-fg) border-(--ui-border)`. Text on a primary background is `text-(--ui-primary-fg)` and on the danger button `text-(--ui-danger-fg)`, never `text-white`. The only fixed white left is the Switch / Slider thumbs.

  **Alert and Toast read `--ui-status`, not the variant tokens.** `src/lib/status.jsx`: each variant adds a class `[--ui-status:var(--ui-success)]` on the root, and every colored part uses `statusClass` (`border-(--ui-status)/30 bg-(--ui-status)/10`, `text-(--ui-status)`, ...). That is what makes one alert recolorable: the `color` prop sets `--ui-status` inline (`statusStyle()`), a class or a rule of the app can set it too, and the variant tokens keep working for the whole app. A token is read where the root is, so a theme wrapper still applies, but a floating Alert lives in `document.body` (use `container`). Do not write a class that names `--ui-success` or the others directly in these two components, it would bypass the per-instance color. The `statusClass` strings must stay plain literals (no template literal, see the size notes).
- **The corner radius is fixed, there is no radius variable.** Boxes (buttons, fields, cards, popovers) use `rounded-[0.5rem]`, smaller parts inside them use a smaller literal such as `rounded-[0.375rem]`, `rounded-[0.3125rem]` or `rounded-[0.25rem]`, and round things use `rounded-full`. Use the bracket form and not `rounded-lg` or `rounded-md`: those read Tailwind's `--radius-*` variables, which an app (shadcn, for one) may define with another value. `scripts/no-radius-variable.test.mjs` fails if `--ui-radius` comes back.
- Dark values live under `[data-theme="dark"], .dark` in the same file. When adding a token, give it both a light and a dark value, and check the component with the docs theme toggle.
- `--ui-primary-hover`, `--ui-primary-soft`, `--ui-primary-fg` and `--ui-danger-solid-hover` are **derived** from `--ui-primary` / `--ui-danger-solid` (`@supports` blocks in `src/styles/index.css`: `color-mix()` for hover and soft, one formula for light and one for dark, and relative color syntax for the text color; the hex values above them are the fixed fallback). An app that changes `--ui-primary` gets all of them. See "The `color` prop" below for how a single element is recolored.
- The library CSS ships **without Preflight** (Tailwind's CSS reset), so it never restyles the consuming app. That means each component must set what a reset would normally set: `box-border`, `m-0`, explicit `border-solid`, and `[font:inherit]` on form controls.
- Tailwind only scans `src/components` and `src/lib` (see `@source` in `src/styles/index.css`). If you put class names in another folder, add it there or the classes will be missing from `dist/style.css`.
- Any element that scrolls (`overflow-auto`, `overflow-y-auto`) gets the `ui-scroll` class, a slim rounded scrollbar defined as a `@utility` in `src/styles/index.css`. Never leave the browser's default scrollbar in a component.
- Reuse the shared class strings in `src/lib/styles.js` (`frameClass`, `controlSize`, `padL`/`padR`, `popoverClass`, `chipClass`, `iconButtonClass`) so all inputs look the same.
- **Specificity.** The build lowers every plain utility to specificity 0 (`:where(.px-4)`, see "Zero-specificity step" in section 7), and the token rules in `src/styles/index.css` are wrapped in `:where()` too, so a class or a `:root` rule from the app wins in any load order. Variants (`hover:`, `focus:`, `checked:`, `disabled:`...) keep their normal specificity on purpose. Two consequences when you write a component: (1) never rely on specificity to make one plain utility beat another, order in the file decides, so use an either/or (`disabled ? "a" : "b"`) instead of stacking two utilities for the same property; (2) a state must be a variant (`hover:bg-...`), not a second plain class.

### Sizes

**CSS variables are for color only.** There is no variable for a size, a width, a height, a thickness or a corner, and no `size` prop. `scripts/css-variables-color-only.test.mjs` fails when a new non-color variable appears in `src/styles/index.css`. The only two exceptions are runtime values the code writes itself, not settings: `--ui-scroll-gap` (Dialog stores the width of the hidden scrollbar) and `--ui-toast-offset` (the slide-in direction of a toast). They are listed in that test.

**Every component has one size, set inside it, and it is responsive on its own.** The rule:

- Write the size **phone first, as a pair**: `max-sm:px-3.5 max-sm:text-xs sm:px-4 sm:text-sm`. `max-sm:` is below `40rem`, `sm:` is `40rem` and up, so exactly one applies. The standard size is the `sm:` one; the phone size is the nearest Tailwind step below it (about 0.875 of the standard), never smaller than `text-xs`.
- **Never write a plain size class next to its `sm:` twin** (`text-xs sm:text-sm`). The build lowers the library utilities to specificity 0, and an app that has its own copy of `.text-xs` would beat the lowered `sm:text-sm` at every width. A variant class has a name of its own, so no app copy competes with it. The guard test fails on a plain token that has an `sm:` pair for the same property.
- For the same reason a size that a user should be able to change from `className` (the text of `Badge` and `Kbd`, for one) is a `max-sm:` + `sm:` pair even when both values are equal (`max-sm:text-xs sm:text-xs`): a plain `text-xs` would beat a `text-sm` in `className` when the app has its own copy of `text-xs`.
- Shared pieces are in `src/lib/styles.js` (`controlHeight`, `controlSize`, `padL`, `padR`) and `src/lib/icons.jsx` (the icon size). Use them in every field so all inputs match. `controlHeight` is a fixed height (`h-*`) for a control that is always one line, so `h-8` in `className` makes it shorter; `controlSize` is a minimum height, only for a control that grows with its content (`TagInput`, a multiple `SelectBase`).
- **A part that depends on a resizable part is written as a share of it**, never as a fixed size, so a `className` that resizes the part keeps the look: the tick of a `Checkbox` is a percentage of the box, the thumb of a `Switch` is the track height minus `0.25rem` and moves with `left: calc(100% - ...)` plus `-translate-x-full`, the dot of a radio is a radial gradient in percent, the stars of a `Rating` are `1em` and the row sets the font size. Check any new part with `className="size-8"` (or the class that resizes it) next to the default.

### Customizing standard (every reusable component)

The rule, for users and for you:

| For | Use |
| --- | --- |
| Colors | the `color` prop, and the `--ui-*` CSS variables (colors only) |
| Size, height, width, thickness, padding, corners | `className` |
| The whole field (label, box and hint) | `wrapperClassName` |

- **`className` lands on the component itself, the part you see**: the `<button>`, the bordered frame of a field, the box of a `Checkbox`, the track of a `Switch`, the bar of a `Slider`, the row of a group. It is never merged into `wrapperClassName`, and `className` and `wrapperClassName` never land on the same element.
- **`wrapperClassName` is on every field that has a label** (every component that renders `Field`, plus `Checkbox` and `Switch`, where it is the row). `Field` gets `className={wrapperClassName}`.
- **No `size` prop, no width or height prop, no `fullWidth`.** A size is a class. A prop is only for behavior (`maxHeight` of an open list, `rows` of a textarea, `length` of an OTP input).
- A component made of many parts puts `className` on the container, and users reach the parts with `[&>*]:` or `[&_input]:`.
- Add the component to `docs/src/content/classNames.js` so its props table says where each class lands. `scripts/customizing-standard.test.mjs` fails on a `size` prop, a `fullWidth` prop, a `classNames` prop, and on `cn(className, wrapperClassName)`.

To change a size for one component, users put classes in `className` (the Customizing page lists them). When you add or change a size, check it at 390px and at 1280px.

### The `color` prop (accent)

Customizing is deliberately small: `className` and `wrapperClassName` for size and layout, the `--ui-*` variables (colors only), and a `color` prop. There is no `classNames` prop and no `data-slot` attribute. Do not add part-by-part styling back: if a component needs another look, add a variable (colors only) or a prop (behavior only).

- **Every component with a brand accent takes `color`.** It is one CSS color that replaces `--ui-primary` for the component and everything inside it. The helper is `accent(color, style)` in `src/lib/accent.js`, spread on the root element: `<div {...accent(color, style)}>` (pass `style` when the root takes it through `...props`, so the two merge). It returns `{ style }` when there is no color, so nothing changes in the DOM.
- **Where to put it.** Inputs that use `Field` pass `color` to `Field`, which puts it on its wrapper, so the focus ring, the popover and everything inside follow (only the base components do this: `PasswordInput`, `SearchInput`, `CurrencyInput`, the pickers and the dropdowns forward it through `...props`). Components without `Field` put it on their root. A component drawn in a portal (`Dialog`) puts it on the box it draws, not on the trigger.
- **Components with a different meaning keep their own rule:** `Rating` sets `--ui-rating` (the stars), `Avatar` fills its fallback, `Tooltip` colors the bubble, and `Alert`, `Toast`, `Badge`, `Progress` and `Spinner` set `--ui-status` (`src/lib/tone.js`, `src/lib/status.jsx`). `Kbd`, `Divider` and `Skeleton` have no color.
- **The stylesheet does the rest.** `data-ui-color` (set by `accent()`) makes `src/styles/index.css` recompute `--ui-primary-hover` and `--ui-primary-soft` on that element, with `light-dark()` so the nearest `data-theme` / `.light` / `.dark` scope decides (an explicit light scope sets `color-scheme: light`, so a light section inside a dark page is right). `--ui-primary-fg` is computed on every theme scope and on `data-ui-color` elements with relative color syntax: white or black by the luminance of `--ui-primary` (the switch at 0.179 gives at least 4.5:1 for any color, which a lightness threshold in OKLCH did not). All of it is in `@supports` blocks with the old fixed values as the fallback.
- **State attributes** are still written `data-x={condition ? "" : undefined}` (`data-invalid`, `data-disabled`, `data-checked`, `data-open`...): they are cheap and handy in tests, but they are not documented as an API.
- **To find a part in a test**, use the role, the label or the text (`getByRole`, `getByLabel`), not a class.

### Form components

- Wrap every labelled control in `Field` and get ids from `useFieldIds()`. Spread `controlA11y()` on the control for `aria-invalid`, `aria-describedby` and `aria-required`.
- Every input supports the same base props: `label`, `hint`, `error`, `required`, `disabled`.
- `required` only shows the asterisk and sets `aria-required`. It must **not** add the native `required` attribute, because validation belongs to Zod.

### React Hook Form compatibility

| Kind | Rule | Used with |
| --- | --- | --- |
| Native-based (Input, Textarea, Select, Checkbox…) | Forward `ref` to the real form element and pass through `name`, `onChange`, `onBlur` | `register()` |
| Custom value (CurrencyInput, dropdowns, pickers…) | Accept `value`, `defaultValue`, `onChange(value)`, `onBlur`, `name`, and forward `ref` to a focusable element | `<Controller>` |

- **Base inputs know nothing about forms.** Keep them as plain controlled / uncontrolled components so they work with any form library or plain state.
- **Every input gets a form field** in `src/form/index.js`, e.g. `export const FormRating = /* @__PURE__ */ field(Rating, "FormRating")`. Use `native` (`{ binding: "register" }`) for native-based inputs, add `registerOptions` if needed, and leave the options out for value-based inputs (`<Controller>`, e.g. NumberInput and CurrencyInput). Also add it to the Form Fields docs (it is listed automatically from `componentDocs`).
- The form components live in `src/form/` and are built as a separate entry, `narasphere-ui/form` (`dist/form.js`). `react-hook-form` is an **optional** peer dependency and must stay external: never import it from `src/components` or `src/lib`, so the main entry works without it.
- `schema` on `<Form>` goes through `schemaResolver` (Standard Schema, with a `safeParseAsync` fallback for old Zod). Don't add `@hookform/resolvers` as a dependency.
- Use `useControllableState` so custom components work both controlled and uncontrolled.
- The forwarded `ref` must point at something focusable, so RHF can focus the first invalid field.
- When a native input's value is changed by code (clear button, stepper), use `setNativeValue()` / `dispatchInput()` from `lib/hooks.js` so `register()` sees the change.

### Accessibility

- Follow the matching WAI-ARIA pattern (combobox + listbox for dropdowns, grid for the calendar, `role="slider"`, `role="switch"`).
- Everything must work with the keyboard. Escape closes popovers and returns focus to the trigger.
- Icon-only buttons need an `aria-label`.

### Animation (Dialog, Toaster)

- Enter and exit animations are plain `@keyframes` in `src/styles/index.css` (`ui-fade-in`, `ui-pop-out`, `ui-toast-in`...), applied with `motion-safe:animate-[name_150ms_ease-out]`, so a user who asks for reduced motion gets none. Choose enter or exit with an either/or in JS (`closing ? "...-out" : "...-in"`), and use `motion-safe:`, never a plain `motion-reduce:` utility: the build gives plain utilities specificity 0, so a `motion-reduce:` override would lose to the animation class.
- An element that must play an exit animation stays mounted until it ends: `usePresence(open, ref)` in `src/lib/hooks.js` does this. It unmounts right away when the element has no animation (reduced motion) and has a one second safety timer. While closing, the element gets `data-closing`.
- Anything drawn outside the app tree (`Dialog` uses a portal) must render nothing until `useIsClient()` is true, so the server and the first client render match.
- Open state by `id` (`dialog.open("id")`) is `createOpenStore()` in `src/lib/openStore.js` (`dialogStore.js` is its only user today) and `useOpenState(store, id)` for the hooks. The store has no React and no DOM, so it is unit-tested in plain Node (`npm test`), and a store file imports it with the `.js` extension for that reason. Wrap the store's methods in arrow functions instead of `export const x = store.x`, so a bundler can drop the ones that are not used (check with `npm run size`). The global object is named `alerts`, not `alert`, so it never hides the browser's `alert()`.
- The Dialog scroll lock sets `overflow: hidden` and a `padding-right` of the scrollbar width on the body, and the same width as `--ui-scroll-gap` on `<html>`. The Toaster root uses that variable to stay where they are (a fixed element would otherwise jump when the viewport gets wider). `scrollbar-gutter: stable` was tried and rejected: the backdrop stops at the edge of the gutter and leaves a bright strip. Test with a real scrollbar: headless Chromium hides scrollbars unless launched with `ignoreDefaultArgs: ["--hide-scrollbars"]`, and then every shift bug passes.
- Contrast of the new components was measured, not guessed: text 4.5:1, icons and buttons 3:1, in both themes. The close button has its own color (`closeButtonClass` in `src/lib/styles.js`): `iconButtonClass` uses `--ui-fg-subtle`, a placeholder color (2.5:1 on white), and is still used by the older components.
- State that depends on the pointer (hover pauses the Toaster clock) is kept per element and cleared when the element goes away, because the browser does not always send `pointerleave` for an element that was removed under the pointer.

### Small components (Badge, Tabs, Stepper, Accordion...)

- **Status color:** a component that takes a `variant` and a `color` sets `--ui-status` on its root and colors everything from it. `toneClass` and `statusStyle` are in `src/lib/tone.js` (`Alert` and `Toast` use the same model through `src/lib/status.jsx`). Do not add a second way to color a component.
- **Logic goes in a pure file** next to the component (`Tabs/nav.js`, `Stepper/status.js`, `Rating/fill.js`, `Tooltip/placement.js`...), with no React and no DOM, tested in `scripts/helpers.test.mjs`. The component only wires it to the markup.
- **Utility order trap (Tailwind v4):** the stylesheet orders `border-0` after `border-b-2` and `border-l`, and `bg-transparent` after `bg-(--x)`, so stacking them makes the first one lose silently (and `cn()` does not merge). Never stack them: use `border-x-0 border-t-0 border-b-2`, or one class per state (`selected` and `idle` hold their own `bg-*` and `border-*`). No `border-0` on a `div` or `span` (they have no border anyway). Check a new state in the browser with computed styles, not by reading the class string.
- **Docs prose leaks:** `.doc ol`, `.doc p` and `.doc h3` have margins and a line height. A component that renders an `li`, `p` or `h3` sets its own (`m-0`, `leading-*`), or it looks different in the docs than in an app.
- **Reduced motion:** every animation and every `transition-transform` uses `motion-safe:`. A spinner keeps turning (it is a loading signal, not decoration), like the one inside `Button`.
- **Contrast:** colored text on a tinted or primary surface uses `--ui-fg` or `--ui-fg-label`, not `--ui-primary` (3.3:1 in the dark theme). Measure with a canvas, in both themes, as for the feedback components. Known and shared with `Slider`: in the dark theme the primary fill and its track (`--ui-bg-strong`) are 1.9:1 apart.

### Error boundaries

- **Every exported component must be wrapped with `withErrorBoundary`** in its `index.js` (see step 1 of [Adding a New Component](#5-adding-a-new-component)). If it crashes while rendering, only that component shows a small fallback and the page keeps working.
- Wrap only in `index.js`. Components that use each other internally (e.g. PasswordInput uses Input) import the raw file, so there is one boundary per public component.
- Mark top-level calls with `/* @__PURE__ */` (`withErrorBoundary(...)`, `forwardRef(...)`, the `icon(...)` calls in `lib/icons.jsx`), otherwise consumers' bundlers can't tree-shake unused components. See [Bundle size](#bundle-size).
- Exception: `ThemeProvider` is not wrapped, because it wraps the whole app.

### Dependencies

- The library has **no runtime dependencies** besides React. Build components in-house instead of adding a UI library.
- `react` and `react-dom` stay in `peerDependencies` (and `devDependencies` for local development). They are never bundled.
- Packages used only by the docs (React Hook Form, Zod, prism-react-renderer) go in `devDependencies`.

## 5. Adding a New Component

1. **Create the component folder**

   ```
   src/components/Rating/
   ├── Rating.jsx
   └── index.js
   ```

   ```js
   // src/components/Rating/index.js
   import Rating from "./Rating";
   import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

   export default /* @__PURE__ */ withErrorBoundary(Rating, "Rating");
   ```

2. **Export it** from `src/index.js`, in the matching group:

   ```js
   export { default as Rating } from "./components/Rating";
   ```

3. **Add docs examples** in `docs/src/examples/rating/`. Each file is one example and must import from `"narasphere-ui"`, exactly like a user would:

   ```
   docs/src/examples/rating/
   ├── RatingBasic.jsx     # hero example
   └── RatingRHF.jsx       # React Hook Form + Zod example
   ```

4. **Register the page** by adding an entry to `componentDocs` in `docs/src/content/components.jsx`. The sidebar and route are created automatically from it:

   ```jsx
   {
     section: "Sliders & Rating", // the menu group (see docs/src/routes.js)
     slug: "rating",
     title: "Rating",
     description: "Pick a score from 1 to 5.",
     rhf: "controller",          // or "register"
     valueType: "number | null",
     hero: "rating/RatingBasic",
     usage: `<Rating value={score} onChange={setScore} />`,
     rhfExample: "rating/RatingRHF",
     props: [/* { name, type, default, description } */],
   }
   ```

   The props table gets `className`, `wrapperClassName` and `color` rows automatically: add the component to `docs/src/content/classNames.js` (where `className` lands) and set `color: false` on the entry when the component has no accent. A `color` row of your own (as `Rating` has) replaces the shared one.

5. **Check it**: run `npm run docs:dev`, try it with mouse and keyboard and at a 390px mobile width, then run `npm run build`.

## 6. Documentation Site

| Path | Purpose |
| --- | --- |
| `docs/src/examples/` | Example files. Each one is both the live preview and the code shown in the **Code** tab, loaded through `docs/src/examples.js` |
| `docs/src/content/components.jsx` | Data for every component page (description, examples, props) |
| `docs/src/pages/ComponentDoc.jsx` | Generic page that renders one `componentDocs` entry |
| `docs/src/pages/` | Hand-written pages: Introduction, Installation, Theming, Customizing, Error handling, Button, Card, Theme, Alert, Dialog, Toast, and `pages/form/` (Form, Form Fields, Custom Field, Form Actions, Without Form) |
| `docs/src/routes.js` | Sidebar sections and routes |
| `docs/src/config.js` | Library name, version (read from `package.json`) and `GITHUB_URL` |

- In the docs, `"narasphere-ui"` is aliased to `src/index.js` and `"narasphere-ui/style.css"` to `src/styles/index.css` (see `docs/vite.config.js`), so previews always show the current source. `docs/src/main.jsx` imports the stylesheet once, exactly like a consumer app.
- The version badge in the header comes from `package.json`, so it always matches the npm version after `npm version` + `npm publish`. It links to that version on npmjs.com.

### Writing standard

- Write docs in English, in short and plain sentences.
- Sidebar labels and page headings use spaced names ("Date Range Picker"), generated from the component name by `docs/src/humanize.js`. Code (imports, JSX) keeps the real component name (`DateRangePicker`, `FormDateRangePicker`).
- **Do not use the em dash character.** Use a period, comma, colon or parentheses instead. This applies to page text, props tables, example code and comments shown in the Code tabs.
- Every component page needs a hero example, usage code, a React Hook Form example (for inputs) and a props table.
- Check every page in both light and dark mode, and at 390px width.
- Set `GITHUB_URL` in `docs/src/config.js` once the repository exists. While it is empty, the header shows a disabled "GitHub (soon)" link.
- To publish the docs, run `npm run docs:build` and upload `docs/dist/` to any static host (GitHub Pages, Netlify, Vercel). Routing uses the URL hash, so no server rewrites are needed. A second `#` links to a heading of a page: `#/theming#status` opens Theming scrolled to the heading with `id="status"` (`splitAnchor` in `docs/src/App.jsx`). Explain a topic once, on the page that owns it (colors on Theming), and link to it from the component pages.

## 7. Build Configuration

**`vite.config.js`** builds two entries (`index` and `form`) in ES and CommonJS, keeps React and React Hook Form external, and adds `"use client"` to every file so the package can be imported from Next.js server components:

```js
export default defineConfig({
  plugins: [react(), tailwindcss(), zeroSpecificity()],
  build: {
    lib: {
      entry: { index: "src/index.js", form: "src/form/index.js" },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => `${entryName}.${format === "es" ? "js" : "cjs"}`,
      cssFileName: "style",
    },
    rolldownOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "react-hook-form"],
      output: { banner: '"use client";' },
    },
  },
});
```

Key fields in **`package.json`**:

| Field | Value | Why |
| --- | --- | --- |
| `main` / `module` / `exports` | `.` (`dist/index.js`, `dist/index.cjs`), `./form`, `./style.css` | Entry points for `import`, `require` and the stylesheet |
| `files` | `["dist"]` | Only the build output is published |
| `sideEffects` | `["**/*.css"]` | Lets bundlers drop unused JS but keep the CSS |
| `peerDependencies` | `react`, `react-dom` `>=18`, optional `react-hook-form` | The app provides them |
| `prepublishOnly` | `npm test && npm run build && npm run size -- --check` | `npm publish` runs the tests, builds and checks the bundle size first |

Build output:

```
dist/
├── index.js, index.cjs      # Main entry
├── form.js, form.cjs        # narasphere-ui/form
├── PhoneInput-<hash>.js     # Chunk shared by both entries (the name is picked by the build, it is not only PhoneInput)
└── style.css                # Precompiled styles, consumers don't need Tailwind
```

### Zero-specificity step

`scripts/zero-specificity.mjs` is a Vite plugin that runs on the emitted `style.css` (and on the docs build, `docs/vite.config.js`). Tailwind writes a utility as `.px-4`; the plugin rewrites every **plain** one (a single class, optionally followed by a pseudo-element) inside `@layer utilities` to `:where(.px-4)`, which has specificity 0. A class from the app, `.btn-wide` or Tailwind's `px-8`, then beats the library in any load order, with no `!important`.

- **Variants are left alone** on purpose (`.hover\:bg-x:hover`, `.checked\:...:checked`, `:is(...)`, `:has(...)`). They keep the specificity their pseudo-class gives them, so the library's own hover and checked rules still beat the plain rule they replace. Lowering them breaks that: if an app also writes a plain class the library uses (the README tells people to write `bg-(--ui-bg)`), the app's copy comes later in the file and would win over the library's hover and checked rules.
- **Pseudo-elements stay outside the wrapper**: `.before\:absolute:before` becomes `:where(.before\:absolute):before`, because `:where(.a::before)` is invalid CSS and the browser would drop the whole rule.
- It only runs in a **production build**, so `docs:dev` shows the CSS without it. Check CSS work with `npm run docs:build` + `npm run docs:preview`.
- `npm test` runs the unit tests of the selector rewriting (`scripts/zero-specificity.test.mjs`). After changing the plugin, also compare the docs build before and after (screenshots, and computed styles at rest, hover and focus), and check that the browser still accepts every rule (a count of `CSSStyleRule`s before and after must match).

### Bundle size

What matters is the size in the user's app, not the size of `dist/`. `dist/` is about 87 KB because it holds every component, but an app that imports only `Button` ships about 1.4 KB gzip, because the bundler drops the rest (tree-shaking).

**Measure it**

```bash
npm run build
npm run size             # table of scenarios: minified and gzip size, and the budget
npm run size -- --why    # also the biggest source files inside each scenario
npm run size -- --check  # exit code 1 when a scenario is over budget (runs in prepublishOnly)
npm run size -- --dist=<folder>   # measure another build output, to compare build settings
```

`scripts/size.mjs` builds small apps from `dist/` with Vite (minified, React external), such as "Button only", "Login form", "DatePicker only" and "Everything". Add a scenario to the `SCENARIOS` list when you add a heavy component, and a number to `BUDGETS`. The budgets are the measured result plus about 20%. Raise one only when the growth is intended, never to silence a regression.

**Rules that keep it small**

1. **Mark every top-level call with `/* @__PURE__ */`**: `forwardRef(...)`, `withErrorBoundary(...)`, `icon(...)`. Without it a bundler must keep the call, and everything it references, even if the component is never used. Vite 8 can often work out that a call is pure by itself, so the size script alone will not catch a missing annotation, but esbuild and webpack cannot. Measured with esbuild: after annotating the icons, `Button` alone went from 2.2 KB to 1.7 KB gzip.
2. **No side effects when a module loads** (no listeners, no registering, no reading `window`). `sideEffects` in `package.json` tells bundlers every file is safe to drop, so a side effect would be silently lost.
3. **No runtime dependencies**, and import shared helpers from their own file, not from `src/index.js`.

**When a budget fails**

1. Run `npm run size -- --why` and look at the failing scenario. A new file or a file that got much bigger is the cause.
2. Check for a top-level call without `/* @__PURE__ */`.
3. Compare with another bundler. esbuild does less analysis than Vite, so it is a good second opinion. In a folder outside the repo, run `npm i esbuild`, copy `package.json` and `dist/` into `node_modules/<name>/` (`sideEffects` only counts when the files sit in a package), then bundle `import { Button } from "<name>"` with `esbuild entry.js --bundle --minify --external:react --external:react-dom --external:react/jsx-runtime` and compare the gzip size before and after your change.

**Tried and rejected**

| Idea | Result |
| --- | --- |
| One file per module (`output.preserveModules`) | Same size with Vite, slightly bigger with esbuild (`Everything` +1.6 KB gzip), and 145 files instead of 7 |
| Minifying `dist/` | Users' bundlers minify anyway and npm already compresses the tarball, while readable files help debugging |
| Shrinking `style.css` | Already minimal: about 5 KB gzip, no unused theme variables, only the classes the components use |

## 8. Testing Locally

### Automated tests

- **`npm test`** runs the unit tests (`scripts/*.test.mjs`): the pure helper of each component, and guard tests that fail when a rule of this guide is broken (no `size` prop, no plain class next to its `sm:` twin, and so on). No browser.
- **`npm run test:e2e`** runs the browser tests (`e2e/`). It starts the docs dev server on a free port by itself and uses Chromium through Playwright (`npx playwright install chromium` the first time). `smoke.test.mjs` opens every docs page in light and dark, on a desktop and on a phone. `behavior.test.mjs` drives the interactive components through their docs examples, with roles and names only. To cover a new component, add a test there that uses its docs example.
- **`npm run types:check`** compiles every docs example against the types. A few examples are listed in `scripts/types/allowed.json` because TypeScript reads plain JavaScript more strictly (an array of strings is not a list of literal types); each has its reason. A new entry there needs one too.

### Types

`src/index.d.ts` and `src/form.d.ts` are generated, do not edit them. The props of a documented component come from its docs table (`docs/src/content`). A docs type that is not valid TypeScript (`Item[]`, `node`) is replaced in `scripts/types/overrides.mjs`, the shared shapes are in `scripts/types/header.d.ts`, and what has no docs table (Button, Dialog, toast, Theme...) is in `scripts/types/manual.d.ts`. Add a prop in the docs, run `npm run types`, then `npm run types:check`.

### Trying the package

Test the real package in another project before every release.

1. Build and pack the library:

   ```bash
   npm run build
   npm pack
   ```

2. Install the archive in a separate React project (for example `../narasphere-test`):

   ```bash
   npm install ../narasphere-ui/narasphere-ui-<version>.tgz
   ```

3. Use it like a normal consumer:

   ```jsx
   import { Button, Input } from "narasphere-ui";
   import "narasphere-ui/style.css";
   ```

4. Verify:

   - [ ] Components render and are styled, without Tailwind installed in the test project
   - [ ] Props, keyboard interaction and forms work
   - [ ] The app's own CSS (fonts, buttons, margins) is unchanged
   - [ ] `npm ls react` shows a single React (no duplicate-instance errors)
   - [ ] No errors or warnings in the browser console

> The `.tgz` is a snapshot. After changing the library, run `npm run build` and `npm pack` again, then reinstall it.

## 9. Releasing

### Versioning

Use Semantic Versioning:

| Command | When |
| --- | --- |
| `npm version patch` | Bug fixes (1.1.0 → 1.1.1) |
| `npm version minor` | New components or props (1.1.0 → 1.2.0) |
| `npm version major` | Breaking changes, e.g. removed or renamed props (1.1.0 → 2.0.0) |

npm rejects a version number that was already published, so always bump first.

### Publish

1. Log in once and check the account:

   ```bash
   npm login
   npm whoami
   ```

2. Check what will be uploaded (only `dist/`, `README.md` and `package.json`):

   ```bash
   npm pack --dry-run
   ```

3. In `CHANGELOG.md`, rename the "Unreleased" heading to the new version and add the date, and check that `README.md` matches the changes.

4. Bump the version and publish:

   ```bash
   npm version minor
   npm publish
   ```

   `npm publish` runs the build and the bundle size check (see [Bundle size](#bundle-size)) automatically, and asks for your 2FA code. Add `--access public` for a scoped package such as `@narasphere/ui`.

5. Confirm the release:

   ```bash
   npm view narasphere-ui version
   ```

   Package page: <https://www.npmjs.com/package/narasphere-ui>

The documentation site is separate from the package. `npm run docs:build` is only needed when you deploy the docs.

Consumers update with:

```bash
npm update narasphere-ui
```

## 10. Publishing as a Team

Other developers do **not** need the same npm account. Each developer uses their own account and is given publish access to the package. Don't share one account: npm requires 2FA, and a shared account hides who published which version.

| Option | Best for | Requires |
| --- | --- | --- |
| Package owners | Small teams, getting started | Each developer has an npm account with 2FA |
| npm Organization | Larger teams, several packages | Scoped package name (`@org/...`) |
| CI publishing | Consistent, auditable releases | GitHub repository + workflow |

### Option 1: Package owners

After the first publish, an existing owner adds others:

```bash
npm owner add <npm-username> narasphere-ui
npm owner ls narasphere-ui                  # list owners
npm owner rm <npm-username> narasphere-ui   # remove access
```

### Option 2: npm Organization

1. Create an organization on [npmjs.com](https://www.npmjs.com/org/create) (free for public packages).
2. Rename the package to a scoped name, e.g. `"name": "@narasphere/ui"`, and update the imports in README and docs examples.
3. Manage members and their read / read-write access through organization teams.
4. Publish the first version with `npm publish --access public`.

### Option 3: Automated publishing with CI

Publish from GitHub Actions (for example when a version tag is pushed) instead of from laptops. Developers merge to the repository and CI builds and publishes. Use npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers) so no npm token has to be stored.

## 11. Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `E403 … Two-factor authentication … is required to publish` | Enable 2FA on npmjs.com (Account → Two-Factor Authentication), then run `npm publish` again. |
| `You cannot publish over the previously published versions` | Bump the version with `npm version patch` / `minor` / `major` first. |
| The npm page shows `0.0.0-stage` / "Temporary Holding Version" | Normal right after the first publish of a new package name. The page is cached; check the real state with `npm view narasphere-ui`. |
| A class is missing from `dist/style.css` | The file is outside the folders listed with `@source` in `src/styles/index.css`, or the class name is built dynamically (e.g. `` `bg-${color}` ``). Write full class names. |
| A consumer's `className` doesn't override a color | The hover, focus and disabled rules keep their own specificity, so a color class only changes the normal state. Tell users to change colors with the `color` prop or the CSS variables. A `rounded-*` class does override the corner, because the build lowers the library's plain utilities to specificity 0. |
| A `px-*` or `text-*` in a consumer's `className` does nothing, at one screen width only | The app's own Tailwind also scanned `narasphere-ui` (a `@source` line pointing at the package, or a linked package outside `node_modules`), so it emitted its own copies of the library's `sm:` classes at normal specificity, and those beat the app's plain class. The library ships its CSS ready made, so no app needs to scan it: remove that `@source`. |
| A dropdown or calendar is cut off | The component sits inside an element with `overflow: hidden` (modal, scrollable table). Popovers are positioned inside their parent, not portaled. |

## 12. References

- React: <https://react.dev/>
- Vite library mode: <https://vite.dev/guide/build#library-mode>
- Tailwind CSS v4: <https://tailwindcss.com/docs>
- React Hook Form: <https://react-hook-form.com/>
- Zod: <https://zod.dev/>
- WAI-ARIA Authoring Practices: <https://www.w3.org/WAI/ARIA/apg/patterns/>
- npm docs: <https://docs.npmjs.com/>
