const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

const ALLOWED_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 2400;

export const IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif";

function isHeic(file: File) {
  return /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

export function isAllowedUploadImage(file: File) {
  const type = file.type.toLowerCase();
  if (ALLOWED_MIME.has(type)) return true;
  if ((!type || type === "application/octet-stream") && ALLOWED_EXT.test(file.name)) return true;
  return ALLOWED_EXT.test(file.name) && type.startsWith("image/");
}

async function canvasJpeg(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Unable to prepare this photograph.");
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.86);
  });
  if (!blob) throw new Error("Unable to prepare this photograph.");
  const name = file.name.replace(/\.[^.]+$/, "") || "photograph";
  return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
}

export async function prepareUploadImage(file: File) {
  if (!isAllowedUploadImage(file)) {
    throw new Error("Use a JPG, PNG, WebP or iPhone HEIC photograph.");
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("This photograph is too large. Use an image under 20MB.");
  }

  const shouldConvert =
    isHeic(file) ||
    file.size > 1.5 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type);

  if (shouldConvert) {
    try {
      const converted = await canvasJpeg(file);
      if (converted.size <= MAX_UPLOAD_BYTES) return converted;
    } catch {
      // Some browsers cannot decode HEIC. Cloudinary can still store the original file.
    }
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("This photograph is too large. Export it as JPG and try again.");
  }

  const jpegName = /\.jpe?g$/i.test(file.name);
  if (jpegName && (file.type === "image/jpg" || file.type === "image/pjpeg" || !file.type)) {
    return new File([file], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  }

  return file;
}
