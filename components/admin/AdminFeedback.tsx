"use client";

import { Suspense, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type ToastKind = "success" | "error";
export type AdminToast = { id: number; kind: ToastKind; text: string };

const AdminFeedbackContext = createContext<{
  notify: (text: string, kind?: ToastKind) => void;
} | null>(null);

export function useAdminToast() {
  const ctx = useContext(AdminFeedbackContext);
  return useCallback(
    (text: string, kind: ToastKind = "success") => {
      if (ctx) {
        ctx.notify(text, kind);
        return;
      }
      window.dispatchEvent(new CustomEvent("admin-toast", { detail: { text, kind } }));
    },
    [ctx],
  );
}

function toastFromQuery(pathname: string, params: URLSearchParams): { text: string; kind: ToastKind } | null {
  const alert = params.get("alert");
  if (alert === "sent") return { text: "Test enquiry alert sent.", kind: "success" };
  if (alert === "error") {
    return { text: "Unable to send the test enquiry alert. Check the email settings.", kind: "error" };
  }
  if (params.get("removed") === "1") return { text: "Sample records removed.", kind: "success" };
  if (params.get("saved") !== "1") return null;
  if (pathname.includes("/gallery")) return { text: "Gallery updated.", kind: "success" };
  if (pathname.includes("/site-maps")) return { text: "Site maps updated.", kind: "success" };
  if (pathname.includes("/settings")) return { text: "Settings saved.", kind: "success" };
  if (pathname.includes("/pages")) return { text: "Page saved.", kind: "success" };
  if (pathname.includes("/properties")) return { text: "Property listing updated.", kind: "success" };
  if (pathname.includes("/projects")) return { text: "Project updated.", kind: "success" };
  if (pathname.includes("/blogs")) return { text: "Article updated.", kind: "success" };
  if (pathname.includes("/locations")) return { text: "Locations updated.", kind: "success" };
  if (pathname.includes("/categories")) return { text: "Categories updated.", kind: "success" };
  if (pathname.includes("/enquiries")) return { text: "Enquiry updated.", kind: "success" };
  if (pathname.includes("/leads")) return { text: "Lead updated.", kind: "success" };
  if (pathname.includes("/hero")) return { text: "Homepage photograph updated.", kind: "success" };
  return { text: "Changes saved.", kind: "success" };
}

function isFilterSubmit(form: HTMLFormElement, submitter: HTMLElement | null) {
  if (form.dataset.adminSkipToast === "true" || submitter?.dataset.adminSkipToast === "true") return true;
  const method = (form.getAttribute("method") || (form.getAttribute("action") ? "get" : "post")).toLowerCase();
  if (method === "get") return true;
  const label = (submitter?.textContent || "").replace(/\s+/g, " ").trim();
  return /show matching|^search$/i.test(label);
}

function markBusy(button: HTMLElement | null) {
  if (!button || button.tagName !== "BUTTON") return;
  button.classList.add("is-busy");
  button.setAttribute("aria-busy", "true");
}

function AdminToastQueryReader({
  notify,
}: {
  notify: (text: string, kind?: ToastKind) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const seen = useRef("");

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const key = `${pathname}?${params.toString()}`;
    const next = toastFromQuery(pathname, params);
    if (!next || seen.current === key) return;
    seen.current = key;
    notify(next.text, next.kind);
    params.delete("saved");
    params.delete("alert");
    params.delete("removed");
    params.delete("ack");
    const qs = params.toString();
    window.history.replaceState(window.history.state, "", qs ? `${pathname}?${qs}` : pathname);
  }, [notify, pathname, searchParams]);

  return null;
}

function AdminToastStack({
  toasts,
  dismiss,
}: {
  toasts: AdminToast[];
  dismiss: (id: number) => void;
}) {
  return (
    <div className="admin-toast-stack" aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div key={toast.id} className={`admin-toast admin-toast-${toast.kind}`} role="status">
          <span className="admin-toast-mark" aria-hidden />
          <p>{toast.text}</p>
          <button type="button" className="admin-toast-close" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default function AdminFeedback({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<AdminToast[]>([]);
  const idRef = useRef(0);

  const notify = useCallback((text: string, kind: ToastKind = "success") => {
    const id = ++idRef.current;
    setToasts((current) => [...current.slice(-2), { id, kind, text }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<{ text?: string; kind?: ToastKind }>).detail;
      if (detail?.text) notify(detail.text, detail.kind || "success");
    }
    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (!form.closest(".admin-shell, .admin-login")) return;
      const submitter = ((event as SubmitEvent).submitter as HTMLElement | null) || form.querySelector("button[type='submit']");
      markBusy(submitter);
      if (isFilterSubmit(form, submitter)) return;
    }
    window.addEventListener("admin-toast", onToast);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("admin-toast", onToast);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [notify]);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <AdminFeedbackContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <AdminToastQueryReader notify={notify} />
      </Suspense>
      <AdminToastStack toasts={toasts} dismiss={dismiss} />
    </AdminFeedbackContext.Provider>
  );
}
