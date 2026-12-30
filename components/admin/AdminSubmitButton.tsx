"use client";

import { useFormStatus } from "react-dom";

type AdminSubmitButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  confirm?: string;
  skipToast?: boolean;
  toast?: string;
};

export default function AdminSubmitButton({
  busy = false,
  children,
  className,
  confirm,
  disabled,
  skipToast,
  toast,
  type = "submit",
  onClick,
  ...props
}: AdminSubmitButtonProps) {
  const { pending } = useFormStatus();
  const waiting = Boolean(busy || (type === "submit" && pending));

  return (
    <button
      {...props}
      type={type}
      className={[className, waiting ? "is-busy" : ""].filter(Boolean).join(" ")}
      disabled={waiting || disabled}
      aria-busy={waiting || undefined}
      data-admin-skip-toast={skipToast ? "true" : undefined}
      data-toast={toast}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {waiting ? <span className="admin-btn-spinner" aria-hidden /> : null}
      <span>{children}</span>
    </button>
  );
}
