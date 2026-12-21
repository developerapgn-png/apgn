import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { hasCloudinaryEnv } from "@/lib/env";

export function getCloudinary() {
  if (!hasCloudinaryEnv()) {
    throw new Error("Cloudinary is not configured.");
  }

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

export function cloudinaryFolder(kind: string) {
  const root = process.env.CLOUDINARY_UPLOAD_FOLDER || "anupam-properties";
  return `${root}/${kind}`;
}

export async function deleteCloudinaryImage(publicId: string | null | undefined) {
  if (!publicId || !hasCloudinaryEnv()) return;
  const client = getCloudinary();
  await client.uploader.destroy(publicId);
}

export function optimizedImageUrl(url: string, width = 1200) {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}
