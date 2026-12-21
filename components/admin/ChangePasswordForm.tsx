"use client";

import { useActionState } from "react";
import { changePasswordAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = { message: "" };

export default function ChangePasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  const saved = state.message.startsWith("Password updated");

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
      <button className="btn btn-gold w-fit" disabled={pending} type="submit">
        {pending ? "Updating..." : "Update password"}
      </button>
      {state.message ? (
        <p className={`text-sm ${saved ? "text-green-800" : "text-red-700"}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
