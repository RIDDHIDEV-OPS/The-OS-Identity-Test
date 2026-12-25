import type { SVGProps } from "react";
import type { AccountSectionId } from "./accountTypes";

type IconProps = SVGProps<SVGSVGElement>;

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="m5.5 7.75 4.5 4.5 4.5-4.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function SidebarToggleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7.5 4v12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function PersonalNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="7.7" cy="9" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.2 13.5c.6-1.4 1.5-2 2.5-2s1.9.6 2.5 2M12 8.5h3M12 11.5h3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function SecurityNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M10 2.8 4.2 5.2v4.6c0 3.8 2.5 6.8 5.8 7.6 3.3-.8 5.8-3.8 5.8-7.6V5.2L10 2.8Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="m7.7 10.2 1.6 1.6 3.2-3.4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function PasswordNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="4"
        y="8.5"
        width="12"
        height="8.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.8 8.5V6.3a3.2 3.2 0 0 1 6.4 0v2.2M10 11.8v2.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function AppsNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle cx="10" cy="4.8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="5.2" cy="13.8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="14.8" cy="13.8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="m8.9 6.3-2.6 5.9M11.1 6.3l2.6 5.9M7.1 13.8h5.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function SessionsNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="3"
        y="4.2"
        width="14"
        height="9.5"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7 16.5h6M10 13.7v2.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function PrivacyNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="3"
        y="6.2"
        width="14"
        height="7.6"
        rx="3.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="13" cy="10" r="2.1" fill="currentColor" />
    </svg>
  );
}

export function AppsGridIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" {...props}>
      <circle cx="7.2" cy="4.6" r="1.35" />
      <circle cx="12.8" cy="4.6" r="1.35" />
      <circle cx="7.2" cy="10" r="1.35" />
      <circle cx="12.8" cy="10" r="1.35" />
      <circle cx="7.2" cy="15.4" r="1.35" />
      <circle cx="12.8" cy="15.4" r="1.35" />
    </svg>
  );
}

export function ContactsNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle
        cx="7.8"
        cy="7.3"
        r="2.6"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M3.2 15.8c.55-2.55 2.25-3.95 4.6-3.95s4.05 1.4 4.6 3.95"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.45"
      />
      <path
        d="M13.3 5a2.3 2.3 0 0 1 0 4.5M14.6 12.1c1.45.45 2.45 1.55 2.9 3.7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.45"
      />
    </svg>
  );
}

export function InboxNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M4.4 5h11.2l1.8 6v4.1a1.5 1.5 0 0 1-1.5 1.5H4.1a1.5 1.5 0 0 1-1.5-1.5V11L4.4 5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.45"
      />
      <path
        d="M2.6 11h4.6l1.15 2h3.3l1.15-2h4.6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.45"
      />
    </svg>
  );
}

export function CalendarNavIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="3.3"
        y="4.4"
        width="13.4"
        height="12.2"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.8 2.8v2.9M13.2 2.8v2.9M3.3 8.3h13.4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.45"
      />
      <circle cx="6.8" cy="11.2" r="0.85" fill="currentColor" />
      <circle cx="10" cy="11.2" r="0.85" fill="currentColor" />
      <circle cx="13.2" cy="11.2" r="0.85" fill="currentColor" />
      <circle cx="6.8" cy="13.9" r="0.85" fill="currentColor" />
      <circle cx="10" cy="13.9" r="0.85" fill="currentColor" />
      <circle cx="13.2" cy="13.9" r="0.85" fill="currentColor" />
    </svg>
  );
}

export function EditPencilIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M13.8 3.8a1.7 1.7 0 0 1 2.4 2.4L7.1 15.3l-3.3.9.9-3.3 9.1-9.1Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect
        x="7"
        y="7"
        width="9"
        height="9"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13 7V5.6A1.6 1.6 0 0 0 11.4 4H5.6A1.6 1.6 0 0 0 4 5.6v5.8A1.6 1.6 0 0 0 5.6 13H7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function SectionIcon({
  section,
  ...props
}: IconProps & { section: AccountSectionId }) {
  switch (section) {
    case "personal":
      return <PersonalNavIcon {...props} />;
    case "security":
      return <SecurityNavIcon {...props} />;
    case "password":
      return <PasswordNavIcon {...props} />;
    case "apps":
      return <AppsNavIcon {...props} />;
    case "sessions":
      return <SessionsNavIcon {...props} />;
    case "privacy":
      return <PrivacyNavIcon {...props} />;
    case "contacts":
      return <ContactsNavIcon {...props} />;
    case "inbox":
      return <InboxNavIcon {...props} />;
    case "calendar":
      return <CalendarNavIcon {...props} />;
    case "chats":
      return <AppsGridIcon {...props} />;
  }
}
