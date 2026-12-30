export type GalleryCategory = {
  id: string;
  name: string;
};

export type OfficePhoto = {
  id: string;
  url: string;
  public_id: string | null;
  alt: string;
  title: string;
  category_id: string | null;
};

export function parseGalleryCategories(value: string | null | undefined): GalleryCategory[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const category = item as Partial<GalleryCategory>;
      if (!category.id || !category.name) return [];
      const name = String(category.name).trim();
      if (!name) return [];
      return [{ id: String(category.id), name }];
    });
  } catch {
    return [];
  }
}

export function serializeGalleryCategories(categories: GalleryCategory[]) {
  return JSON.stringify(categories);
}

export function parseOfficePhotos(value: string | null | undefined): OfficePhoto[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const photo = item as Partial<OfficePhoto>;
      if (!photo.id || !photo.url) return [];
      return [
        {
          id: String(photo.id),
          url: String(photo.url),
          public_id: photo.public_id ? String(photo.public_id) : null,
          alt: photo.alt ? String(photo.alt) : "Anupam Properties photograph",
          title: photo.title ? String(photo.title) : "Photograph",
          category_id: photo.category_id ? String(photo.category_id) : null,
        },
      ];
    });
  } catch {
    return [];
  }
}

export function serializeOfficePhotos(photos: OfficePhoto[]) {
  return JSON.stringify(photos);
}
