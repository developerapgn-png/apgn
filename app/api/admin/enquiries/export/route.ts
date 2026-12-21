import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

function csvEscape(value: unknown) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

async function loadKind(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  kind: string,
  params: URLSearchParams,
) {
  const table = kind === "seller" ? "seller_enquiries" : kind === "general" ? "general_enquiries" : "property_enquiries";
  let query = supabase.from(table).select("*").order("created_at", { ascending: false });
  const status = params.get("status");
  const q = params.get("q");
  const market = params.get("market");
  if (status) query = query.eq("status", status);
  if (q) {
    const safeQuery = q.replace(/[%_,()]/g, " ").trim();
    if (safeQuery) query = query.or(`name.ilike.%${safeQuery}%,phone.ilike.%${safeQuery}%`);
  }
  if (market && kind !== "seller") query = query.eq("market_slug", market);
  const { data } = await query;
  return (data || []).map((item: Record<string, unknown>) => ({ ...item, kind }));
}

export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const params = new URL(request.url).searchParams;
  const kind = params.get("kind") || "all";
  const rows =
    kind === "all"
      ? (
          await Promise.all([
            loadKind(supabase, "property", params),
            loadKind(supabase, "general", params),
            loadKind(supabase, "seller", params),
          ])
        ).flat()
      : await loadKind(supabase, kind, params);

  const headers = ["kind", "name", "phone", "email", "status", "created_at", "market_slug", "property_title", "subject", "property_type", "message"];
  const csv = [
    headers.join(","),
    ...rows.map((row: Record<string, unknown>) => headers.map((header) => csvEscape(row[header])).join(",")),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=anupam-enquiries.csv",
    },
  });
}
