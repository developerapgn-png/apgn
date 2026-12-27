/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomUUID } from "crypto";
import {
  isValidLocalAdminToken,
  LOCAL_ADMIN_COOKIE,
  LOCAL_ADMIN_USER_ID,
} from "@/lib/local-auth";
import {
  readLocalStore,
  setTableRows,
  tableRows,
  writeLocalStore,
  type LocalRow,
} from "@/lib/local-db/store";

type Filter =
  | { type: "eq"; column: string; value: unknown }
  | { type: "in"; column: string; value: unknown[] }
  | { type: "gte"; column: string; value: unknown }
  | { type: "lte"; column: string; value: unknown }
  | { type: "or"; expression: string };

type Order = { column: string; ascending: boolean; nullsFirst: boolean };

type Relation =
  | { kind: "one"; table: string; fk: string }
  | { kind: "many"; table: string; fk: string };

const RELATIONS: Record<string, Record<string, Relation>> = {
  properties: {
    markets: { kind: "one", table: "markets", fk: "market_id" },
    property_categories: { kind: "one", table: "property_categories", fk: "category_id" },
    locations: { kind: "one", table: "locations", fk: "location_id" },
    projects: { kind: "one", table: "projects", fk: "project_id" },
    property_images: { kind: "many", table: "property_images", fk: "property_id" },
  },
  projects: {
    markets: { kind: "one", table: "markets", fk: "market_id" },
    locations: { kind: "one", table: "locations", fk: "location_id" },
    project_images: { kind: "many", table: "project_images", fk: "project_id" },
  },
  locations: {
    markets: { kind: "one", table: "markets", fk: "market_id" },
  },
  blogs: {
    blog_categories: { kind: "one", table: "blog_categories", fk: "category_id" },
    markets: { kind: "one", table: "markets", fk: "market_id" },
  },
};

const PUBLIC_READ: Record<string, (row: LocalRow) => boolean> = {
  properties: (row) => row.publish_status === "published",
  projects: (row) => row.publish_status === "published",
  blogs: (row) => row.publish_status === "published",
  locations: (row) => row.is_published === true,
  property_images: () => true,
  project_images: () => true,
  markets: () => true,
  property_categories: () => true,
  blog_categories: () => true,
  site_settings: () => true,
  site_pages: () => true,
  site_maps: (row) => row.is_published === true,
};

function splitSelect(select: string) {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  for (const char of select) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function pickColumns(row: LocalRow, columns: string) {
  if (!columns || columns === "*") return { ...row };
  const next: LocalRow = {};
  for (const column of columns.split(",").map((item) => item.trim()).filter(Boolean)) {
    next[column] = row[column];
  }
  return next;
}

function matchesOr(row: LocalRow, expression: string) {
  return expression.split(",").some((part) => {
    const match = part.trim().match(/^([a-z0-9_]+)\.ilike\.%(.*)%$/i);
    if (!match) return false;
    return String(row[match[1]] ?? "")
      .toLowerCase()
      .includes(match[2].toLowerCase());
  });
}

function compare(a: unknown, b: unknown) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b));
}

class LocalQuery implements PromiseLike<{ data: any; error: any; count: number | null }> {
  private action: "select" | "insert" | "update" | "delete" | "upsert" = "select";
  private selectClause = "*";
  private countMode: "exact" | null = null;
  private head = false;
  private filters: Filter[] = [];
  private orders: Order[] = [];
  private limitCount: number | null = null;
  private rangeFrom: number | null = null;
  private rangeTo: number | null = null;
  private payload: LocalRow | LocalRow[] | null = null;
  private singleMode: "none" | "single" | "maybe" = "none";
  private returning = false;

  constructor(
    private table: string,
    private admin: boolean,
  ) {}

  select(columns = "*", options?: { count?: "exact"; head?: boolean }) {
    this.selectClause = columns;
    this.countMode = options?.count || null;
    this.head = Boolean(options?.head);
    this.returning = this.action !== "select";
    return this;
  }

  insert(payload: LocalRow | LocalRow[]) {
    this.action = "insert";
    this.payload = payload;
    return this;
  }

  update(payload: LocalRow) {
    this.action = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.action = "delete";
    return this;
  }

  upsert(payload: LocalRow | LocalRow[]) {
    this.action = "upsert";
    this.payload = payload;
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ type: "eq", column, value });
    return this;
  }

  in(column: string, value: unknown[]) {
    this.filters.push({ type: "in", column, value });
    return this;
  }

  gte(column: string, value: unknown) {
    this.filters.push({ type: "gte", column, value });
    return this;
  }

  lte(column: string, value: unknown) {
    this.filters.push({ type: "lte", column, value });
    return this;
  }

  or(expression: string) {
    this.filters.push({ type: "or", expression });
    return this;
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      column,
      ascending: options?.ascending !== false,
      nullsFirst: Boolean(options?.nullsFirst),
    });
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  range(from: number, to: number) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }

  maybeSingle() {
    this.singleMode = "maybe";
    return this;
  }

  single() {
    this.singleMode = "single";
    return this;
  }

  then<TResult1 = { data: any; error: any; count: number | null }, TResult2 = never>(
    onfulfilled?:
      | ((value: { data: any; error: any; count: number | null }) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  private visible(row: LocalRow) {
    if (this.admin) return true;
    const rule = PUBLIC_READ[this.table];
    return rule ? rule(row) : false;
  }

  private matches(row: LocalRow) {
    return this.filters.every((filter) => {
      if (filter.type === "eq") return row[filter.column] === filter.value;
      if (filter.type === "in") return filter.value.includes(row[filter.column]);
      if (filter.type === "gte") {
        return row[filter.column] != null && (row[filter.column] as string | number) >= (filter.value as string | number);
      }
      if (filter.type === "lte") {
        return row[filter.column] != null && (row[filter.column] as string | number) <= (filter.value as string | number);
      }
      return matchesOr(row, filter.expression);
    });
  }

  private applySelect(storeRows: LocalRow[], store: ReturnType<typeof readLocalStore>) {
    const parts = splitSelect(this.selectClause);
    const nested = parts
      .map((part) => {
        const match = part.match(/^([a-z0-9_]+)\s*\((.*)\)$/i);
        return match ? { name: match[1], columns: match[2] } : null;
      })
      .filter(Boolean) as { name: string; columns: string }[];
    const baseColumns = parts.filter((part) => !part.includes("(")).join(", ") || "*";

    return storeRows.map((row) => {
      const next = pickColumns(row, baseColumns.includes("*") ? "*" : baseColumns);
      for (const relation of nested) {
        const config = RELATIONS[this.table]?.[relation.name];
        if (!config) continue;
        const related = tableRows(store, config.table);
        if (config.kind === "one") {
          const found = related.find((item) => item.id === row[config.fk]) || null;
          next[relation.name] = found ? pickColumns(found, relation.columns || "*") : null;
        } else {
          next[relation.name] = related
            .filter((item) => item[config.fk] === row.id)
            .map((item) => pickColumns(item, relation.columns || "*"));
        }
      }
      return next;
    });
  }

  private cascadeDelete(store: ReturnType<typeof readLocalStore>, ids: unknown[]) {
    if (this.table === "properties") {
      setTableRows(
        store,
        "property_images",
        tableRows(store, "property_images").filter((row) => !ids.includes(row.property_id)),
      );
    }
    if (this.table === "projects") {
      setTableRows(
        store,
        "project_images",
        tableRows(store, "project_images").filter((row) => !ids.includes(row.project_id)),
      );
    }
  }

  private async execute() {
    try {
      const store = readLocalStore();
      const rows = tableRows(store, this.table);

      if (this.action === "select") {
        let result = rows.filter((row) => this.visible(row) && this.matches(row));
        const count = result.length;
        for (const order of [...this.orders].reverse()) {
          result = [...result].sort((left, right) => {
            const compared = compare(left[order.column], right[order.column]);
            return order.ascending ? compared : -compared;
          });
        }
        if (this.rangeFrom != null && this.rangeTo != null) {
          result = result.slice(this.rangeFrom, this.rangeTo + 1);
        } else if (this.limitCount != null) {
          result = result.slice(0, this.limitCount);
        }
        if (this.head) return { data: null, error: null, count };
        const selected = this.applySelect(result, store);
        if (this.singleMode !== "none") {
          if (selected.length === 0) {
            return this.singleMode === "maybe"
              ? { data: null, error: null, count }
              : { data: null, error: { message: "No rows" }, count };
          }
          if (selected.length > 1) {
            return { data: null, error: { message: "Multiple rows" }, count };
          }
          return { data: selected[0], error: null, count };
        }
        return { data: selected, error: null, count: this.countMode ? count : null };
      }

      if (!this.admin && this.action !== "insert") {
        return { data: null, error: { message: "Unauthorized" }, count: null };
      }
      if (!this.admin && this.action === "insert") {
        const allowed = ["property_enquiries", "general_enquiries", "seller_enquiries"];
        if (!allowed.includes(this.table)) {
          return { data: null, error: { message: "Unauthorized" }, count: null };
        }
      }

      const now = new Date().toISOString();
      const incoming = Array.isArray(this.payload) ? this.payload : this.payload ? [this.payload] : [];

      if (this.action === "insert" || this.action === "upsert") {
        const written: LocalRow[] = [];
        const nextRows = [...rows];
        for (const item of incoming) {
          const existingIndex =
            this.action === "upsert"
              ? nextRows.findIndex((row) => row.id === item.id)
              : -1;
          const record = {
            id: item.id ?? (this.table === "site_settings" || this.table === "private_settings" ? 1 : randomUUID()),
            created_at: item.created_at || now,
            updated_at: now,
            ...(this.table.endsWith("_enquiries") ? { status: "new" } : {}),
            ...item,
          };
          if (existingIndex >= 0) nextRows[existingIndex] = { ...nextRows[existingIndex], ...record };
          else nextRows.push(record);
          written.push(record);
        }
        setTableRows(store, this.table, nextRows);
        writeLocalStore(store);
        if (!this.returning) return { data: written, error: null, count: written.length };
        const selected = this.applySelect(written, store);
        if (this.singleMode !== "none") return { data: selected[0] || null, error: null, count: selected.length };
        return { data: selected, error: null, count: selected.length };
      }

      const matched = rows.filter((row) => this.matches(row));
      if (this.action === "update") {
        const nextRows = rows.map((row) =>
          this.matches(row) ? { ...row, ...(this.payload as LocalRow), updated_at: now } : row,
        );
        setTableRows(store, this.table, nextRows);
        writeLocalStore(store);
        return { data: matched, error: null, count: matched.length };
      }

      const ids = matched.map((row) => row.id);
      this.cascadeDelete(store, ids);
      setTableRows(
        store,
        this.table,
        rows.filter((row) => !this.matches(row)),
      );
      writeLocalStore(store);
      return { data: matched, error: null, count: matched.length };
    } catch (error) {
      return {
        data: null,
        error: { message: error instanceof Error ? error.message : "Local store error" },
        count: null,
      };
    }
  }
}

export function createLocalClient(options?: { admin?: boolean }) {
  const admin = Boolean(options?.admin);
  return {
    from(table: string) {
      return new LocalQuery(table, admin);
    },
    auth: {
      async getClaims() {
        const { cookies } = await import("next/headers");
        const cookieStore = await cookies();
        const token = cookieStore.get(LOCAL_ADMIN_COOKIE)?.value;
        if (!isValidLocalAdminToken(token)) return { data: null, error: null };
        return { data: { claims: { sub: LOCAL_ADMIN_USER_ID } }, error: null };
      },
      async signInWithPassword() {
        return { data: null, error: { message: "Use local admin login." } };
      },
      async signOut() {
        return { error: null };
      },
    },
  };
}
