import type { ComponentProps } from "react";

type IconProps = ComponentProps<"svg">;

function Icon(props: IconProps) {
  return (
    <svg
      data-slot="icon"
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 12h17M13.5 5.5 20 11q1.2 1 0 2l-6.5 5.5" />
    </Icon>
  );
}

export function ArrowLeft(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20.5 12h-17M10.5 5.5 4 11q-1.2 1 0 2l6.5 5.5" />
    </Icon>
  );
}

export function ArrowUp(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20.5v-17M5.5 10.5 11 4q1-1.2 2 0l5.5 6.5" />
    </Icon>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 19 18.5 5.5M7 5h10q2 0 2 2v10" />
    </Icon>
  );
}

export function NavArrowDown(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 9 5.6 5.6q1.4 1.4 2.8 0L19 9" />
    </Icon>
  );
}

export function NavArrowLeft(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m15 5-5.6 5.6q-1.4 1.4 0 2.8L15 19" />
    </Icon>
  );
}

export function NavArrowRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 5 5.6 5.6q1.4 1.4 0 2.8L9 19" />
    </Icon>
  );
}

export function Check(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m4 12.5 4.5 4.4q.9.9 1.8-.1L20 6.5" />
    </Icon>
  );
}

export function Plus(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 12h15M12 4.5v15" />
    </Icon>
  );
}

export function Xmark(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5.5 5.5 13 13m0-13-13 13" />
    </Icon>
  );
}

export function Refresh(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20 9a8.5 8.5 0 1 0 .1 5.7M20.5 3.5V8q0 1.5-1.5 1.5h-4.5" />
    </Icon>
  );
}

export function Language(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4" ry="9.5" />
      <path d="M2.5 12h19" />
    </Icon>
  );
}

export function Mail(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2" y="4.5" width="20" height="15" rx="4" />
      <path d="m3 7 7 5.4q2 1.5 4 0L21 7" />
    </Icon>
  );
}

export function Github(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 21v-2.5c0-1.4.3-2.2 1-3-4-.4-6.3-2.3-6.3-6 0-1.6.6-3 1.8-4-.4-1.1-.4-2.3 0-3.5 1.6.2 3 .8 4 1.6a13 13 0 0 1 5 0c1-.8 2.4-1.4 4-1.6.4 1.2.4 2.4 0 3.5 1.2 1 1.8 2.4 1.8 4 0 3.7-2.3 5.6-6.3 6 .7.8 1 1.6 1 3V21M9 19c-4.8 1.4-4.3-2.7-7-3" />
    </Icon>
  );
}

export function Linkedin(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
      <path d="M7.5 10.5V17m0-10v.2M11.5 17v-6.5m0 3.1c0-4.2 5.5-4.5 5.5-.4V17" />
    </Icon>
  );
}

export function Gamepad(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 5.5c-3.3 0-4.4 2.9-5.4 7.6C1 20 4.1 21.7 8.2 16.8c.7-.8 1.3-1.1 2.3-1.1h3c1 0 1.6.3 2.3 1.1 4.1 4.9 7.2 3.2 5.6-3.7-1-4.7-2.1-7.6-5.4-7.6Z" />
      <path d="M6 10.7h4m-2-2v4m7-.8h.2m2.1-2.4h.2" />
    </Icon>
  );
}

export function Tools(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M13.4 3.3A6 6 0 0 0 10 10l-6.6 6.6a2.8 2.8 0 0 0 4 4L14 14a6 6 0 0 0 7.2-7.4l-3.6 3.6-3.1-.7-.7-3.1 3.6-3.6a6 6 0 0 0-4 .5Z" />
      <path d="M5.6 18.4h.1" />
    </Icon>
  );
}

export function Puzzle(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6h3.5C8 1 16 1 14.5 6H18q1 0 1 1v3.5c4.5-1 4.5 6 0 5V19q0 2-2 2h-4c1.5-5-6.5-5-5 0H5q-2 0-2-2v-4c5 1.5 5-6.5 0-5V8q0-2 3-2Z" />
    </Icon>
  );
}

export function Brain(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 6a3.3 3.3 0 0 0-6.6 0A4 4 0 0 0 3 12a4 4 0 0 0 1.6 6A3.8 3.8 0 0 0 12 17V6a3.3 3.3 0 0 1 6.6 0 4 4 0 0 1 2.4 6 4 4 0 0 1-1.6 6 3.8 3.8 0 0 1-7.4-1M5.4 6Q6 9 8.5 9M12 12q-4 0-4 3.5M18.6 6Q16 6.5 16 9m5 3q-4-1-4 3" />
    </Icon>
  );
}

export function Clock(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 6.5V12l4 2.5" />
    </Icon>
  );
}

export function Cube(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10" />
    </Icon>
  );
}

export function Eye(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2 12Q12-3 22 12 12 27 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  );
}

export function Folder(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2 16.5v-9Q2 4 5.5 4H9l3 3h6.5Q22 7 22 10.5v6q0 3.5-3.5 3.5h-13Q2 20 2 16.5ZM2 10.5h20" />
    </Icon>
  );
}

export function GitFork(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="5" cy="5" r="2.5" />
      <circle cx="19" cy="5" r="2.5" />
      <circle cx="12" cy="19" r="2.5" />
      <path d="M5 7.5V9q0 3 3 3h8q3 0 3-3V7.5M12 12v4.5" />
    </Icon>
  );
}

export function Play(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 5q0-3 2.6-1.4L20 10.5q2.4 1.5 0 3L8.6 20.4Q6 22 6 19Z" />
    </Icon>
  );
}

export function Prohibition(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="m5.3 5.3 13.4 13.4" />
    </Icon>
  );
}

export function Terminal(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m6 9 3.5 3L6 15m6 0h5" />
    </Icon>
  );
}

export function Trash(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 6h18M9 6V4q0-2 2-2h2q2 0 2 2v2M5 6l1 13q.2 2.5 3 2.5h6q2.8 0 3-2.5l1-13M10 10v7m4-7v7" />
    </Icon>
  );
}

export function CloudXmark(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 18H7a5 5 0 0 1-.7-10A6.5 6.5 0 0 1 19 9a4 4 0 0 1 3 4M14 14l7 7m0-7-7 7" />
    </Icon>
  );
}

export function WarningTriangle(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 4.5q2-3.5 4 0l7.5 13Q23 21 19.5 21h-15Q1 21 2.5 17.5ZM12 9v4.5m0 3.5v.1" />
    </Icon>
  );
}
