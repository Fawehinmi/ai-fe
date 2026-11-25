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
