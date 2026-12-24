// Small inline icons used inside components (no icon library dependency).
const base = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
};

const icon = (paths) =>
  function Icon({ className = "max-sm:size-3.5 sm:size-4", ...props }) {
    return (
      <svg {...base} className={className} {...props}>
        {paths}
      </svg>
    );
  };

export const MenuIcon = /* @__PURE__ */ icon(
  <path d="M4 6h16M4 12h16M4 18h16" />,
);
export const PlayIcon = /* @__PURE__ */ icon(
  <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
);
export const PauseIcon = /* @__PURE__ */ icon(
  <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="none" />,
);
export const ChevronDownIcon = /* @__PURE__ */ icon(<path d="m6 9 6 6 6-6" />);
export const ChevronUpIcon = /* @__PURE__ */ icon(<path d="m18 15-6-6-6 6" />);
export const ChevronLeftIcon = /* @__PURE__ */ icon(
  <path d="m15 18-6-6 6-6" />,
);
export const ChevronRightIcon = /* @__PURE__ */ icon(
  <path d="m9 18 6-6-6-6" />,
);
export const CheckIcon = /* @__PURE__ */ icon(<path d="M20 6 9 17l-5-5" />);
export const MinusIcon = /* @__PURE__ */ icon(<path d="M5 12h14" />);
export const PlusIcon = /* @__PURE__ */ icon(<path d="M12 5v14M5 12h14" />);
export const XIcon = /* @__PURE__ */ icon(<path d="M18 6 6 18M6 6l12 12" />);
export const FilterIcon = /* @__PURE__ */ icon(
  <path d="M3 5h18l-7 8.5V19l-4 2v-7.5z" />,
);
export const ColumnsIcon = /* @__PURE__ */ icon(
  <path d="M3 5h18v14H3zM9 5v14M15 5v14" />,
);
export const DownloadIcon = /* @__PURE__ */ icon(
  <path d="M12 4v11m-5-4 5 5 5-5M5 20h14" />,
);
export const DensityIcon = /* @__PURE__ */ icon(
  <path d="M4 5h16M4 9.5h16M4 14.5h16M4 19h16" />,
);
export const GroupIcon = /* @__PURE__ */ icon(
  <path d="M4 5h16M4 11h16M8 15h12M8 19h12" />,
);
export const GripIcon = /* @__PURE__ */ icon(
  <path
    d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"
    strokeWidth={3}
  />,
);
export const BookmarkIcon = /* @__PURE__ */ icon(
  <path d="M6 4h12v17l-6-4-6 4z" />,
);
export const MoreIcon = /* @__PURE__ */ icon(
  <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} />,
);
export const ChevronsUpDownIcon = /* @__PURE__ */ icon(
  <path d="m8 9 4-4 4 4M8 15l4 4 4-4" />,
);
export const ArrowUpIcon = /* @__PURE__ */ icon(
  <path d="M12 19V5M5 12l7-7 7 7" />,
);
export const ArrowDownIcon = /* @__PURE__ */ icon(
  <path d="M12 5v14M19 12l-7 7-7-7" />,
);
export const ExternalLinkIcon = /* @__PURE__ */ icon(
  <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />,
);
export const SearchIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
);
export const EyeIcon = /* @__PURE__ */ icon(
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const EyeOffIcon = /* @__PURE__ */ icon(
  <>
    <path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" />
  </>,
);
export const CalendarIcon = /* @__PURE__ */ icon(
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>,
);
export const ClockIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
);
export const UploadIcon = /* @__PURE__ */ icon(
  <>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m17 8-5-5-5 5M12 3v12" />
  </>,
);
export const FileIcon = /* @__PURE__ */ icon(
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
  </>,
);
export const AlertIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4M12 16h.01" />
  </>,
);
export const InfoIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </>,
);
export const CheckCircleIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </>,
);
export const WarningIcon = /* @__PURE__ */ icon(
  <>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </>,
);
export const XCircleIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m15 9-6 6M9 9l6 6" />
  </>,
);
export const SunIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </>,
);
export const MoonIcon = /* @__PURE__ */ icon(
  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
);
export const MonitorIcon = /* @__PURE__ */ icon(
  <>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </>,
);
// Pass fill="currentColor" for a filled star.
export const StarIcon = /* @__PURE__ */ icon(
  <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" />,
);
export const CopyIcon = /* @__PURE__ */ icon(
  <>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </>,
);
export const UserIcon = /* @__PURE__ */ icon(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </>,
);
export const SpinnerIcon = ({
  className = "max-sm:size-3.5 sm:size-4",
  ...props
}) => (
  <svg {...base} className={`animate-spin ${className}`} {...props}>
    <path d="M21 12a9 9 0 1 1-6.2-8.6" />
  </svg>
);
export const PencilIcon = /* @__PURE__ */ icon(
  <>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </>,
);
