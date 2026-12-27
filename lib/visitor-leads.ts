import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";

export const LEAD_SUBJECT_PREFIX = "Lead · ";

export type VisitorLead = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  source_path: string;
  source_label: string;
  property_slug: string | null;
  property_title: string | null;
  status: string;
  created_at: string;
  storage: "visitor_leads" | "general_enquiries";
};

function writer() {
  if (!hasSupabaseEnv() || hasServiceRoleEnv()) return createAdminClient();
  return createPublicClient();
}

function missingTable(error: { message?: string; code?: string } | null) {
  const message = error?.message || "";
  return (
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    /visitor_leads/i.test(message) && /does not exist|schema cache|could not find/i.test(message)
  );
}

function fromDedicated(row: Record<string, unknown>): VisitorLead {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    email: row.email ? String(row.email) : null,
    phone: String(row.phone || ""),
    source_path: String(row.source_path || ""),
    source_label: String(row.source_label || "Property page"),
    property_slug: row.property_slug ? String(row.property_slug) : null,
    property_title: row.property_title ? String(row.property_title) : null,
    status: String(row.status || "new"),
    created_at: String(row.created_at || ""),
    storage: "visitor_leads",
  };
}

function fromFallback(row: Record<string, unknown>): VisitorLead | null {
  const subject = String(row.subject || "");
  if (!subject.startsWith(LEAD_SUBJECT_PREFIX)) return null;
  const message = String(row.message || "");
  const pathMatch = message.match(/^Submitted from (\S+)/);
  return {
    id: String(row.id),
    name: String(row.name || ""),
    email: row.email ? String(row.email) : null,
    phone: String(row.phone || ""),
    source_path: pathMatch?.[1] || "",
    source_label: subject.slice(LEAD_SUBJECT_PREFIX.length) || "Property page",
    property_slug: null,
    property_title: null,
    status: String(row.status || "new"),
    created_at: String(row.created_at || ""),
    storage: "general_enquiries",
  };
}

export function isLeadSubject(subject: string | null | undefined) {
  return Boolean(subject && subject.startsWith(LEAD_SUBJECT_PREFIX));
}

export async function saveVisitorLead(input: {
  name: string;
  email: string;
  phone: string;
  sourcePath: string;
  sourceLabel: string;
  propertySlug?: string | null;
  propertyTitle?: string | null;
}) {
  const supabase = writer();
  if (!supabase) return { id: null, error: "Unable to save these details right now." };

  const dedicated = await supabase
    .from("visitor_leads")
    .insert({
      name: input.name,
      email: input.email,
      phone: input.phone,
      source_path: input.sourcePath,
      source_label: input.sourceLabel,
      property_slug: input.propertySlug || null,
      property_title: input.propertyTitle || null,
    })
    .select("id")
    .maybeSingle();

  if (!dedicated.error && dedicated.data?.id) {
    return { id: String(dedicated.data.id), error: null };
  }

  if (dedicated.error && !missingTable(dedicated.error)) {
    return { id: null, error: "Could not save these details. Please try again." };
  }

  const fallback = await supabase
    .from("general_enquiries")
    .insert({
      name: input.name,
      phone: input.phone,
      email: input.email,
      subject: `${LEAD_SUBJECT_PREFIX}${input.sourceLabel}`.slice(0, 120),
      message: `Submitted from ${input.sourcePath}`,
    })
    .select("id")
    .maybeSingle();

  if (fallback.error || !fallback.data?.id) {
    return { id: null, error: "Could not save these details. Please try again." };
  }
  return { id: String(fallback.data.id), error: null };
}

type LeadQueryClient = {
  from: (table: string) => {
    select: (columns: string) => {
      order: (
        column: string,
        options: { ascending: boolean },
      ) => PromiseLike<{ data: Record<string, unknown>[] | null; error: { message?: string; code?: string } | null }>;
      eq: (
        column: string,
        value: string,
      ) => {
        maybeSingle: () => PromiseLike<{ data: Record<string, unknown> | null; error: { message?: string } | null }>;
      };
    };
  };
};

export async function listVisitorLeads(
  supabase: LeadQueryClient,
  filters: { status?: string; q?: string } = {},
) {
  const dedicatedQuery = supabase.from("visitor_leads").select("*").order("created_at", { ascending: false });
  const dedicated = await dedicatedQuery;
  const dedicatedRows = dedicated.error ? [] : ((dedicated.data || []) as Record<string, unknown>[]).map(fromDedicated);

  const fallback = await supabase.from("general_enquiries").select("*").order("created_at", { ascending: false });
  const fallbackRows = ((fallback.data || []) as Record<string, unknown>[])
    .map(fromFallback)
    .filter((row): row is VisitorLead => Boolean(row));

  let rows = [...dedicatedRows, ...fallbackRows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (filters.status) rows = rows.filter((row) => row.status === filters.status);
  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    rows = rows.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q) ||
        (row.email || "").toLowerCase().includes(q) ||
        row.source_label.toLowerCase().includes(q),
    );
  }
  return rows;
}

export async function getVisitorLeadById(id: string) {
  const supabase = writer();
  if (!supabase) return null;
  return getVisitorLead(supabase as unknown as LeadQueryClient, id);
}

export async function getVisitorLead(supabase: LeadQueryClient, id: string) {
  const dedicated = await supabase.from("visitor_leads").select("*").eq("id", id).maybeSingle();
  if (dedicated.data) return fromDedicated(dedicated.data as Record<string, unknown>);
  const fallback = await supabase.from("general_enquiries").select("*").eq("id", id).maybeSingle();
  if (!fallback.data) return null;
  return fromFallback(fallback.data as Record<string, unknown>);
}

export async function countNewVisitorLeads(supabase: LeadQueryClient) {
  const rows = await listVisitorLeads(supabase, { status: "new" });
  return rows.length;
}
