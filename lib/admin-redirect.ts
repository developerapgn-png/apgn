export function withSaved(path: string) {
  const [pathname, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  if (!params.has("saved") && !params.has("alert") && !params.has("removed")) {
    params.set("saved", "1");
  }
  params.set("ack", Date.now().toString());
  return `${pathname}?${params.toString()}`;
}
