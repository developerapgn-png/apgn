export type OfficePhoto = {
  id: string;
  url: string;
  public_id: string | null;
  alt: string;
  title: string;
};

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
          alt: photo.alt ? String(photo.alt) : "Anupam Properties office photograph",
          title: photo.title ? String(photo.title) : "Office photograph",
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
