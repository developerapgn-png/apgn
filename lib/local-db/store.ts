import fs from "fs";
import path from "path";
import { DEFAULT_PAGES } from "@/lib/pages";

export type LocalRow = Record<string, unknown>;

export type LocalStore = {
  markets: LocalRow[];
  property_categories: LocalRow[];
  locations: LocalRow[];
  projects: LocalRow[];
  project_images: LocalRow[];
  properties: LocalRow[];
  property_images: LocalRow[];
  blog_categories: LocalRow[];
  blogs: LocalRow[];
  property_enquiries: LocalRow[];
  general_enquiries: LocalRow[];
  visitor_leads: LocalRow[];
  site_maps: LocalRow[];
  seller_enquiries: LocalRow[];
  enquiry_notes: LocalRow[];
  site_settings: LocalRow[];
  private_settings: LocalRow[];
  site_pages: LocalRow[];
  profiles: LocalRow[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");
const SEED_PATH = path.join(DATA_DIR, "local-store.seed.json");

function emptyStore(): LocalStore {
  return {
    markets: [],
    property_categories: [],
    locations: [],
    projects: [],
    project_images: [],
    properties: [],
    property_images: [],
    blog_categories: [],
    blogs: [],
    property_enquiries: [],
    general_enquiries: [],
    visitor_leads: [],
    site_maps: [],
    seller_enquiries: [],
    enquiry_notes: [],
    site_settings: [],
    private_settings: [],
    site_pages: [],
    profiles: [],
  };
}

export function readLocalStore(): LocalStore {
  if (!fs.existsSync(STORE_PATH)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(SEED_PATH)) {
      fs.copyFileSync(SEED_PATH, STORE_PATH);
    } else {
      fs.writeFileSync(STORE_PATH, JSON.stringify(emptyStore(), null, 2));
    }
  }
  const store = JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) as LocalStore;
  if (!Array.isArray(store.site_pages) || store.site_pages.length === 0) {
    store.site_pages = DEFAULT_PAGES.map((page) => ({ ...page }));
    writeLocalStore(store);
  }
  if (!Array.isArray(store.visitor_leads)) {
    store.visitor_leads = [];
    writeLocalStore(store);
  }
  if (!Array.isArray(store.site_maps)) {
    store.site_maps = [];
    writeLocalStore(store);
  }
  if (!Array.isArray(store.private_settings) || store.private_settings.length === 0) {
    store.private_settings = [
      {
        id: 1,
        enquiry_alert_email: "developer.apgn@gmail.com",
        updated_at: new Date().toISOString(),
      },
    ];
    writeLocalStore(store);
  }
  return store;
}

export function writeLocalStore(store: LocalStore) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

export function tableRows(store: LocalStore, table: string): LocalRow[] {
  const rows = store[table as keyof LocalStore];
  return Array.isArray(rows) ? rows : [];
}

export function setTableRows(store: LocalStore, table: string, rows: LocalRow[]) {
  (store as Record<string, LocalRow[]>)[table] = rows;
}
