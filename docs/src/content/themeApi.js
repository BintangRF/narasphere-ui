// API tables of ThemeProvider, ThemeToggle and useTheme(), shown on the Theming page.

export const providerProps = [
  {
    name: "defaultTheme",
    type: `"light" | "dark" | "system"`,
    default: `"system"`,
    description:
      'Theme used when nothing is saved yet. "system" follows the OS setting.',
  },
  {
    name: "storageKey",
    type: "string",
    default: `"narasphere-theme"`,
    description: "localStorage key used to remember the choice.",
  },
  {
    name: "enableStorage",
    type: "boolean",
    default: "true",
    description: "Save the choice in localStorage and sync it across tabs.",
  },
  {
    name: "darkClass",
    type: "string | null",
    default: `"dark"`,
    description:
      "Class added to <html> in dark mode, for Tailwind's dark: variant in your own code. Pass null to disable.",
  },
];

export const toggleProps = [
  {
    name: "variant",
    type: `"icon" | "segmented"`,
    default: `"icon"`,
    description:
      "One button that toggles light ⇄ dark, or a Light / Dark / System switch.",
  },
  {
    name: "showLabels",
    type: "boolean",
    default: "true",
    description: "Show text labels in the segmented variant.",
  },
  {
    name: "labels",
    type: "{ light?, dark?, system?, label?, toLight?, toDark? }",
    description: "The texts of the toggle, to translate them.",
  },
  { name: "className", type: "string", description: "Extra classes." },
];

export const hookReturn = [
  {
    name: "theme",
    type: `"light" | "dark" | "system"`,
    description: "The user's choice.",
  },
  {
    name: "resolvedTheme",
    type: `"light" | "dark"`,
    description: "What is actually shown (system resolved to light or dark).",
  },
  {
    name: "setTheme",
    type: "(theme) => void",
    description: "Change the theme.",
  },
  {
    name: "toggleTheme",
    type: "() => void",
    description: "Switch between light and dark.",
  },
];
