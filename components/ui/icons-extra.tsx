import type { ReactNode, SVGProps } from "react";

function makeIcon(paths: ReactNode, displayName: string) {
  function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={20}
        height={20}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        {paths}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

export const Users = makeIcon(
  <>
    <circle cx="9" cy="8" r="3.25" />
    <path d="M3.5 19.25c.6-3 2.9-5 5.5-5s4.9 2 5.5 5" />
    <path d="M15.5 4.9a3.25 3.25 0 0 1 0 6.2" />
    <path d="M17.5 14.6c1.6.6 2.7 2.2 3 4.65" />
  </>,
  "Users"
);

export const UserPlus = makeIcon(
  <>
    <circle cx="10" cy="8" r="3.25" />
    <path d="M4 19.25c.6-3 3-5 6-5s5.4 2 6 5" />
    <path d="M19 8v6M16 11h6" />
  </>,
  "UserPlus"
);

export const Settings = makeIcon(
  <>
    <circle cx="12" cy="12" r="6.25" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M12 2.75v2.5M12 18.75v2.5M2.75 12h2.5M18.75 12h2.5M5.46 5.46l1.77 1.77M16.77 16.77l1.77 1.77M5.46 18.54l1.77-1.77M16.77 7.23l1.77-1.77" />
  </>,
  "Settings"
);

export const GraduationCap = makeIcon(
  <>
    <path d="M2.75 9.5 12 5l9.25 4.5L12 14 2.75 9.5Z" />
    <path d="M6.5 11.4v4.35c1.4 1.3 3.4 2 5.5 2s4.1-.7 5.5-2V11.4" />
    <path d="M21.25 9.5v5" />
  </>,
  "GraduationCap"
);

export const CalendarDays = makeIcon(
  <>
    <rect x="3.75" y="5" width="16.5" height="15.25" rx="2" />
    <path d="M3.75 9.75h16.5M8 3v4M16 3v4" />
    <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" />
  </>,
  "CalendarDays"
);

export const Layers = makeIcon(
  <>
    <path d="M12 3.5 21 8l-9 4.5L3 8l9-4.5Z" />
    <path d="m3 12 9 4.5 9-4.5" />
    <path d="m3 16 9 4.5 9-4.5" />
  </>,
  "Layers"
);

export const ArrowLeftRight = makeIcon(
  <>
    <path d="M7.5 4.5 4 8l3.5 3.5M4 8h15" />
    <path d="M16.5 12.5 20 16l-3.5 3.5M20 16H5" />
  </>,
  "ArrowLeftRight"
);

export const IdCard = makeIcon(
  <>
    <rect x="2.75" y="5" width="18.5" height="14" rx="2" />
    <circle cx="8.5" cy="11" r="2" />
    <path d="M5.5 16c.5-1.5 1.6-2.25 3-2.25s2.5.75 3 2.25M14 10h4.5M14 13.5h3" />
  </>,
  "IdCard"
);

export const ClipboardCheck = makeIcon(
  <>
    <rect x="5.25" y="4.5" width="13.5" height="16.25" rx="2" />
    <path d="M9 4.5V3.75h6v.75M9 3.75h6" />
    <path d="m9 13 2 2 4-4.5" />
  </>,
  "ClipboardCheck"
);

export const Lock = makeIcon(
  <>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8.5 10.5V7.75a3.5 3.5 0 0 1 7 0v2.75" />
  </>,
  "Lock"
);

export const Download = makeIcon(
  <>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
    <path d="M5 19.5h14" />
  </>,
  "Download"
);

export const ExternalLink = makeIcon(
  <>
    <path d="M13.5 4.5h6v6M19.5 4.5 11 13" />
    <path d="M18 14.5v4a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6h4" />
  </>,
  "ExternalLink"
);

export const Presentation = makeIcon(
  <>
    <rect x="3.5" y="4" width="17" height="11.5" rx="1.5" />
    <path d="M12 15.5V19M8.5 20.5 12 19l3.5 1.5" />
    <path d="m8 11.5 2.5-2.5 2 2 3.5-3.5" />
  </>,
  "Presentation"
);

export const UserCheck = makeIcon(
  <>
    <circle cx="9.5" cy="8" r="3.25" />
    <path d="M3.5 19.25c.6-3 3-5 6-5 1.4 0 2.7.4 3.7 1.2" />
    <path d="m15 17.5 2 2 4-4.5" />
  </>,
  "UserCheck"
);

export const ListChecks = makeIcon(
  <>
    <path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17" />
    <path d="M11.5 6.5H20M11.5 12.5H20M11.5 18.5H20" />
  </>,
  "ListChecks"
);

export const PenCheck = makeIcon(
  <>
    <path d="M14.5 5.5 18.5 9.5 9 19H5v-4z" />
    <path d="m13 7 4 4" />
    <path d="m14 19 2 2 4-4.5" />
  </>,
  "PenCheck"
);

export const Bell = makeIcon(
  <>
    <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </>,
  "Bell"
);

export const Megaphone = makeIcon(
  <>
    <path d="M4 10v4a1 1 0 0 0 1 1h2l8 4.5v-15L7 9H5a1 1 0 0 0-1 1z" />
    <path d="M7.5 15 9 20h2l-1-5M18.5 9.5a3.5 3.5 0 0 1 0 5" />
  </>,
  "Megaphone"
);

export const Flag = makeIcon(
  <>
    <path d="M5 21V4" />
    <path d="M5 4.5h11l-2 4 2 4H5" />
  </>,
  "Flag"
);

export const MessageSquare = makeIcon(
  <>
    <path d="M4.5 5.5h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4.5 3.5v-14.5a1 1 0 0 1 1-1z" />
  </>,
  "MessageSquare"
);

export const Globe = makeIcon(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5z" />
  </>,
  "Globe"
);

export const Inbox = makeIcon(
  <>
    <path d="M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    <path d="M4 13.5h4.5l1 2h5l1-2H20" />
  </>,
  "Inbox"
);

export const Award = makeIcon(
  <>
    <circle cx="12" cy="9" r="5.5" />
    <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
  </>,
  "Award"
);

export const Stairs = makeIcon(
  <>
    <path d="M4 19.5h5v-5h5v-5h6" />
    <path d="M4 19.5V20h16v-.5" />
  </>,
  "Stairs"
);

export const Gauge = makeIcon(
  <>
    <path d="M4 17a8 8 0 1 1 16 0" />
    <path d="m12 17 4-5" />
  </>,
  "Gauge"
);
