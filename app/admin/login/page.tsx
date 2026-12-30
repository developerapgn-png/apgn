"use client";

import { useActionState, useEffect } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { useAdminToast } from "@/components/admin/AdminFeedback";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";

const initial: AuthState = { message: "" };

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(loginAction, initial);
  const notify = useAdminToast();

  useEffect(() => {
    if (state.message) notify(state.message, "error");
  }, [notify, state]);

  return (
    <div className="admin-login flex min-h-dvh items-center justify-center bg-black px-4">
      <form action={action} className="card w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold">Anupam Properties Admin</h1>
        <p className="mt-2 text-sm text-muted">Sign in to manage listings, articles and enquiries.</p>
        <label className="mt-5 block">
          <span className="mb-1 block text-sm font-medium">Email</span>
          <input className="field" type="email" name="email" required />
        </label>
        <label className="mt-3 block">
          <span className="mb-1 block text-sm font-medium">Password</span>
          <input className="field" type="password" name="password" required />
        </label>
        <AdminSubmitButton className="btn btn-gold mt-5 w-full" busy={pending} skipToast>
          {pending ? "Signing in..." : "Sign in"}
        </AdminSubmitButton>
        {state.message ? <p className="mt-3 text-sm text-red-700">{state.message}</p> : null}
      </form>
    </div>
  );
}
