"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = { message: "" };

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(loginAction, initial);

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
        <button className="btn btn-gold mt-5 w-full" disabled={pending} type="submit">
          {pending ? "Signing in..." : "Sign in"}
        </button>
        {state.message ? <p className="mt-3 text-sm text-red-700">{state.message}</p> : null}
      </form>
    </div>
  );
}
