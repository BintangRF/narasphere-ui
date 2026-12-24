// Reference tables of the Theming page: the CSS variables and their defaults
// (light / dark). Three groups, one table each: brand, surface (neutral
// colors) and status.

export const brandVariables = [
  {
    name: "--ui-primary",
    type: "color",
    default: "#284062 / #4a6aa6",
    description:
      "Primary button background, selected states, input focus border and focus ring. Hover and soft colors follow it.",
  },
  {
    name: "--ui-primary-hover",
    type: "color",
    default: "from --ui-primary",
    description:
      "Primary button background on hover. Computed from --ui-primary (a darker mix in light mode, a lighter one in dark mode). Set it only to pick a different color.",
  },
  {
    name: "--ui-primary-soft",
    type: "color",
    default: "from --ui-primary",
    description:
      "Soft primary background, e.g. the selected date range. Computed from --ui-primary and the surface color. Set it only to pick a different color.",
  },
  {
    name: "--ui-primary-fg",
    type: "color",
    default: "from --ui-primary",
    description:
      "Text and icons on a primary background: the primary button, the selected day, the check mark. Picked for you: white or black, whichever has more contrast with --ui-primary (at least 4.5:1). Set it only to choose another color.",
  },
];

export const surfaceVariables = [
  {
    name: "--ui-bg",
    type: "color",
    default: "#ffffff / #111827",
    description: "Surface of inputs, cards and popovers.",
  },
  {
    name: "--ui-bg-muted",
    type: "color",
    default: "#f9fafb / #1a2232",
    description: "Disabled surface.",
  },
  {
    name: "--ui-bg-subtle",
    type: "color",
    default: "#f3f4f6 / #1f2937",
    description: "Hover background, chips, secondary button.",
  },
  {
    name: "--ui-bg-strong",
    type: "color",
    default: "#e5e7eb / #374151",
    description: "Slider track, dividers, secondary button hover.",
  },
  {
    name: "--ui-fg",
    type: "color",
    default: "#111827 / #f9fafb",
    description: "Main text.",
  },
  {
    name: "--ui-fg-label",
    type: "color",
    default: "#374151 / #e5e7eb",
    description: "Field labels.",
  },
  {
    name: "--ui-fg-muted",
    type: "color",
    default: "#6b7280 / #9ca3af",
    description: "Hints, descriptions, secondary text.",
  },
  {
    name: "--ui-fg-subtle",
    type: "color",
    default: "#9ca3af / #6b7280",
    description: "Placeholders and icons.",
  },
  {
    name: "--ui-border",
    type: "color",
    default: "#d1d5db / #374151",
    description: "Input and checkbox borders.",
  },
  {
    name: "--ui-border-subtle",
    type: "color",
    default: "#e5e7eb / #273244",
    description: "Card and popover borders, dividers.",
  },
  {
    name: "--ui-scroll-thumb",
    type: "color",
    default: "#c4c9d2 / #4b5563",
    description: "Scrollbar thumb in the textarea, dropdown lists and pickers.",
  },
  {
    name: "--ui-scroll-thumb-hover",
    type: "color",
    default: "#9ca3af / #6b7280",
    description: "Scrollbar thumb while the pointer is over the scroll area.",
  },
  {
    name: "--ui-overlay",
    type: "color",
    default: "rgb(0 0 0 / 0.5) / rgb(0 0 0 / 0.65)",
    description: "The backdrop behind a Dialog.",
  },
];

export const statusVariables = [
  {
    name: "--ui-danger",
    type: "color",
    default: "#dc2626 / #f87171",
    description:
      "Error text, borders and rings. Also the danger color of Alert and Toast.",
  },
  {
    name: "--ui-danger-solid",
    type: "color",
    default: "#dc2626 / #dc2626",
    description: "Danger button background.",
  },
  {
    name: "--ui-danger-solid-hover",
    type: "color",
    default: "from --ui-danger-solid",
    description:
      "Danger button background on hover. Computed from --ui-danger-solid.",
  },
  {
    name: "--ui-danger-fg",
    type: "color",
    default: "#ffffff",
    description: "Text on the danger button.",
  },
  {
    name: "--ui-info",
    type: "color",
    default: "#2563eb / #60a5fa",
    description:
      "Info color of Alert and Toast. Set it to var(--ui-primary) to follow the brand.",
  },
  {
    name: "--ui-success",
    type: "color",
    default: "#15803d / #4ade80",
    description: "Success color of Alert and Toast.",
  },
  {
    name: "--ui-warning",
    type: "color",
    default: "#b45309 / #fbbf24",
    description: "Warning color of Alert and Toast.",
  },
  {
    name: "--ui-status",
    type: "color",
    default: "set by each component",
    description:
      "The color of one Alert, Toast, Badge, Progress or Spinner. The color prop sets it, and so can your own CSS: .promo-alert { --ui-status: #8b5cf6 }. An alert or a toast keeps the theme color for its text, so a custom color only has to be visible as an icon in both themes.",
  },
];
