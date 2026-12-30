"use client";

import { useActionState, useEffect } from "react";
import { changePasswordAction, type AuthState } from "@/app/actions/auth";
import { useAdminToast } from "@/components/admin/AdminFeedback";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";

const initial: AuthState = { message: "" };

export default function ChangePasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  const notify = useAdminToast();
  const saved = state.message.startsWith("Password updated");

  useEffect(() => {
    if (!state.message) return;
    notify(state.message, saved ? "success" : "error");
  }, [notify, saved, state]);

  return (
    <form action={action} className="card mt-6 grid max-w-xl gap-4 p-5">
      <label>
        <span className="mb-1 block text-sm font-medium">Admin email</span>
        <input className="field" value={email} readOnly />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Current password</span>
        <input className="field" type="password" name="currentPassword" autoComplete="current-password" required minLength={8} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">New password</span>
        <input className="field" type="password" name="newPassword" autoComplete="new-password" required minLength={8} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Confirm new password</span>
        <input className="field" type="password" name="confirmPassword" autoComplete="new-password" required minLength={8} />
      </label>
      <AdminSubmitButton className="btn btn-gold w-fit" busy={pending} skipToast>
        {pending ? "Updating..." : "Update password"}
      </AdminSubmitButton>
      {state.message ? (
        <p className={`text-sm ${saved ? "text-green-800" : "text-red-700"}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
