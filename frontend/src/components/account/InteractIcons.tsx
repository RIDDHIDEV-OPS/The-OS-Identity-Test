import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function BuildingIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect x="4" y="3" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7.5 6.5h1.5M11 6.5h1.5M7.5 9.8h1.5M11 9.8h1.5M8.5 17v-3.5h3V17" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function MailOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect x="2.8" y="4.5" width="14.4" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="m3.5 6 6.5 4.6L16.5 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function PhoneOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M5.4 3.5h2.4l1 3-1.6 1.3a9.5 9.5 0 0 0 5 5l1.3-1.6 3 1v2.4a1.5 1.5 0 0 1-1.6 1.5C8.5 15.8 4.2 11.5 3.9 5.1A1.5 1.5 0 0 1 5.4 3.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function ReplyArrowIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M8 6.5 4 10l4 3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      <path d="M4.5 10h8a3.8 3.8 0 0 1 3.8 3.8v1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}

export function ArchiveOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect x="2.8" y="4" width="14.4" height="3.2" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4.2 7.2v7.8a1.4 1.4 0 0 0 1.4 1.4h8.8a1.4 1.4 0 0 0 1.4-1.4V7.2M8.2 10.5h3.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function MapPinOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path
        d="M10 17s5-4.3 5-8.5a5 5 0 1 0-10 0C5 12.7 10 17 10 17Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
      <circle cx="10" cy="8.5" r="1.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function StarOutlineIcon({
  filled = false,
  ...props
}: IconProps & { filled?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} {...props}>
      <path
        d="m10 3.2 2.1 4.2 4.7.7-3.4 3.3.8 4.6-4.2-2.2-4.2 2.2.8-4.6L3.2 8.1l4.7-.7L10 3.2Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function ClockOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 6.5V10l2.4 1.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function VideoOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect x="2.8" y="5.5" width="10.2" height="9" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
      <path d="m13 8.5 4.2-2.2v7.4L13 11.5" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M10 3.2 11.6 8l4.8 1.6-4.8 1.6L10 16l-1.6-4.8L3.6 9.6 8.4 8 10 3.2Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function HashIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M7.5 4 6 16M14 4l-1.5 12M4 8h12M3.5 12.5h12" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}

export function ChevronLeftSmallIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M12.2 5.5 7.7 10l4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

export function ChevronRightSmallIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M7.8 5.5 12.3 10l-4.5 4.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

export function ComposeSquareIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M11 4.2H5.5A1.8 1.8 0 0 0 3.7 6v8.5a1.8 1.8 0 0 0 1.8 1.8H14a1.8 1.8 0 0 0 1.8-1.8V9" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      <path d="m14.8 3.5 1.7 1.7-6.8 6.8-2.2.5.5-2.2 6.8-6.8Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function FilterBarsIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M3.5 5.8h13M6 10h8M8.5 14.2h3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}

export function ChatBubbleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="M4.2 5.2h11.6a1.6 1.6 0 0 1 1.6 1.6v7a1.6 1.6 0 0 1-1.6 1.6H8.2l-3.4 2.3v-2.3H4.2a1.6 1.6 0 0 1-1.6-1.6v-7a1.6 1.6 0 0 1 1.6-1.6Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function StatusRingIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeDasharray="3.2 2.4" strokeWidth="1.5" />
      <path d="M10 7v6M7 10h6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function SettingsCogIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 3.4v1.5M10 15.1v1.5M3.4 10h1.5M15.1 10h1.5M5.3 5.3l1.1 1.1M13.6 13.6l1.1 1.1M14.7 5.3l-1.1 1.1M6.4 13.6l-1.1 1.1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function SmileIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7.6" cy="8.6" r="0.8" fill="currentColor" />
      <circle cx="12.4" cy="8.6" r="0.8" fill="currentColor" />
      <path d="M7.3 11.8c.7 1.1 1.6 1.6 2.7 1.6s2-.5 2.7-1.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function ClipIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="m14.4 9.1-4.8 4.8a3.2 3.2 0 0 1-4.5-4.5l5.4-5.4a2.2 2.2 0 0 1 3.1 3.1l-5.1 5.1a1.1 1.1 0 1 1-1.6-1.6l4.4-4.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

export function SendPlaneIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <path d="m16.5 3.8-6.1 13.1-1.9-5.3-5.3-1.9 13.3-5.9Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

export function MicOutlineIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" {...props}>
      <rect x="7.8" y="3.4" width="4.4" height="7.6" rx="2.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.2 9.8a4.8 4.8 0 0 0 9.6 0M10 14.6v2.2M7.8 16.8h4.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}
