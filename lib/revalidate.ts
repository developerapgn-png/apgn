import { updateTag } from "next/cache";

export function revalidatePublicContent() {
  updateTag("settings");
  updateTag("markets");
  updateTag("categories");
  updateTag("locations");
  updateTag("properties");
  updateTag("projects");
  updateTag("blogs");
  updateTag("pages");
  updateTag("site-maps");
}
