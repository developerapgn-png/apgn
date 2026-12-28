import type { CSSProperties, ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function BaseIcon({ title, children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.27-1.38a9.86 9.86 0 0 0 4.77 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.76-1.84-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74 1.49.64 1.89.7 2.57.59.41-.06 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.10-.23-.17-.48-.29Z" />
    </BaseIcon>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9A4.5 4.5 0 0 1 16.5 21h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 1.8A2.7 2.7 0 0 0 4.8 7.5v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9Zm9.45 1.35a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1ZM12 8.1A3.9 3.9 0 1 1 8.1 12 3.9 3.9 0 0 1 12 8.1Zm0 1.8A2.1 2.1 0 1 0 14.1 12 2.1 2.1 0 0 0 12 9.9Z" />
    </BaseIcon>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M14.5 8.5V6.8c0-.7.5-1.3 1.3-1.3H17V3h-2.1C12.5 3 11 4.6 11 6.9v1.6H9v2.6h2V21h3.2v-9.9h2.3l.5-2.6h-2.8Z" />
    </BaseIcon>
  );
}

export function XIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 4h3.7l4.1 5.7L16.8 4H20l-6.4 7.4L20.2 20h-3.7l-4.4-6.1L7.2 20H4l6.8-7.8L4 4Z" />
    </BaseIcon>
  );
}

export function YoutubeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C17.9 5 12 5 12 5s-5.9 0-7.7.3A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9C6.1 19 12 19 12 19s5.9 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" />
    </BaseIcon>
  );
}

export function LinkedinIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6.2 9.2H3.4V20h2.8V9.2ZM4.8 4A1.7 1.7 0 1 0 4.8 7.4 1.7 1.7 0 0 0 4.8 4ZM20.6 20h-2.8v-5.6c0-1.5-.5-2.5-1.9-2.5-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20H11V9.2h2.7v1.5c.4-.7 1.4-1.8 3.4-1.8 2.5 0 4.5 1.6 4.5 5.2V20Z" />
    </BaseIcon>
  );
}

export function OtherSocialIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10.5 13.5 8.8 15.2a3 3 0 1 1-4.2-4.2l2.6-2.6a3 3 0 0 1 4.2 0l.4.4-1.3 1.3-.4-.4a1.2 1.2 0 0 0-1.7 0L6 12a1.2 1.2 0 0 0 1.7 1.7l1.7-1.7 1.1 1.5Zm3-3L15.2 8.8a3 3 0 1 1 4.2 4.2l-2.6 2.6a3 3 0 0 1-4.2 0l-.4-.4 1.3-1.3.4.4a1.2 1.2 0 0 0 1.7 0L18 12a1.2 1.2 0 0 0-1.7-1.7l-1.7 1.7-1.1-1.5Z" />
    </BaseIcon>
  );
}

export function SocialIcon({
  network,
  className,
}: {
  network: string;
  className?: string;
}) {
  const props = { className, width: 18, height: 18 };
  if (network === "instagram") return <InstagramIcon {...props} />;
  if (network === "facebook") return <FacebookIcon {...props} />;
  if (network === "x") return <XIcon {...props} />;
  if (network === "youtube") return <YoutubeIcon {...props} />;
  if (network === "linkedin") return <LinkedinIcon {...props} />;
  return <OtherSocialIcon {...props} />;
}

function AppTile({
  size,
  className,
  style,
  children,
}: {
  size: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[22%] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.28)] ${className || ""}`}
      style={{ width: size, height: size, ...style }}
    >
      {children}
    </span>
  );
}

export function InstagramAppIcon({ size = 36 }: { size?: number }) {
  return (
    <AppTile
      size={size}
      style={{
        background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
      }}
    >
      <InstagramIcon className="text-white" width={size * 0.58} height={size * 0.58} />
    </AppTile>
  );
}

export function YoutubeAppIcon({ size = 36 }: { size?: number }) {
  return (
    <AppTile size={size} className="bg-[#ff0000]">
      <YoutubeIcon className="text-white" width={size * 0.62} height={size * 0.62} />
    </AppTile>
  );
}

export function WhatsAppAppIcon({ size = 36 }: { size?: number }) {
  return (
    <AppTile size={size} className="bg-[#25d366]">
      <WhatsAppIcon className="text-white" width={size * 0.62} height={size * 0.62} />
    </AppTile>
  );
}

export function PhoneAppIcon({ size = 36 }: { size?: number }) {
  return (
    <AppTile size={size} className="bg-[#34c759]">
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill="white" aria-hidden="true">
        <path d="M7.2 3.4c.4-.4 1-.5 1.5-.3l2.2.9c.5.2.8.7.8 1.3v2.2c0 .4-.2.8-.5 1.1L9.8 10c.8 1.6 2 2.8 3.6 3.6l1.4-1.4c.3-.3.7-.5 1.1-.5h2.2c.6 0 1.1.3 1.3.8l.9 2.2c.2.5.1 1.1-.3 1.5l-1.2 1.2c-.4.4-1 .6-1.6.6C11.4 19 5 12.6 5 6.2c0-.6.2-1.2.6-1.6L7.2 3.4Z" />
      </svg>
    </AppTile>
  );
}

export function FacebookAppIcon({ size = 36 }: { size?: number }) {
  return (
    <AppTile size={size} className="bg-[#1877f2]">
      <FacebookIcon className="text-white" width={size * 0.58} height={size * 0.58} />
    </AppTile>
  );
}

export function SocialAppIcon({ network, size = 36 }: { network: string; size?: number }) {
  if (network === "instagram") return <InstagramAppIcon size={size} />;
  if (network === "youtube") return <YoutubeAppIcon size={size} />;
  if (network === "facebook") return <FacebookAppIcon size={size} />;
  if (network === "linkedin") {
    return (
      <AppTile size={size} className="bg-[#0a66c2]">
        <LinkedinIcon className="text-white" width={size * 0.58} height={size * 0.58} />
      </AppTile>
    );
  }
  if (network === "x") {
    return (
      <AppTile size={size} className="bg-black">
        <XIcon className="text-white" width={size * 0.52} height={size * 0.52} />
      </AppTile>
    );
  }
  return (
    <AppTile size={size} className="bg-[#4a4a4a]">
      <OtherSocialIcon className="text-white" width={size * 0.52} height={size * 0.52} />
    </AppTile>
  );
}
