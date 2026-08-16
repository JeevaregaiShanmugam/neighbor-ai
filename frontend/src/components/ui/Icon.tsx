type IconName =
  | "mapPin"
  | "moon"
  | "sun"
  | "coffee"
  | "trees"
  | "train"
  | "sparkles"
  | "moreHorizontal"
  | "navigation"
  | "send"
  | "trash";

export default function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "mapPin":
      return (
        <svg {...common}>
          <path d="M12 21s6-4.35 6-11a6 6 0 1 0-12 0c0 6.65 6 11 6 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "moon":
      return (
        <svg {...common}>
          <path d="M21 12.8A8.7 8.7 0 0 1 11.2 3a8.8 8.8 0 1 0 9.8 9.8Z" />
        </svg>
      );
    case "sun":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
        </svg>
      );
    case "coffee":
      return (
        <svg {...common}>
          <path d="M4 9h12v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9Z" />
          <path d="M16 11h2a2 2 0 0 1 0 4h-2" />
          <path d="M7 6V4M11 6V4" />
        </svg>
      );
    case "trees":
      return (
        <svg {...common}>
          <path d="M5 19h14" />
          <path d="M8 19V8l-2 2M16 19V8l2 2M12 19V6" />
          <path d="M12 3 9 6h6l-3-3Z" />
        </svg>
      );
    case "train":
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="12" rx="2" />
          <path d="M8 20l-2 2M16 20l2 2M9 8h6M9 12h6" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
          <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
        </svg>
      );
    case "moreHorizontal":
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="1.25" />
          <circle cx="12" cy="12" r="1.25" />
          <circle cx="19" cy="12" r="1.25" />
        </svg>
      );
    case "navigation":
      return (
        <svg {...common}>
          <path d="M3 11.5 21 3l-8.5 18-1.7-7.2L3 11.5Z" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <path d="M3 12 20 4l-4.2 16-3.8-7.1L3 12Z" />
          <path d="M20 4 9 15" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      );
    default:
      return null;
  }
}
