"use client";

import AdminSubmitButton from "@/components/admin/AdminSubmitButton";

export default function ConfirmSubmit({
  message,
  className,
  children,
  name,
  value,
}: {
  message: string;
  className?: string;
  children: React.ReactNode;
  name?: string;
  value?: string;
}) {
  return (
    <AdminSubmitButton className={className} name={name} value={value} confirm={message}>
      {children}
    </AdminSubmitButton>
  );
}
