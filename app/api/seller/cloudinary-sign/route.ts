import { NextResponse } from "next/server";
import { cloudinaryFolder, getCloudinary } from "@/lib/cloudinary";
import { hasCloudinaryEnv } from "@/lib/env";
import { clientIp, isSameOrigin, tooManyHits } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unable to start photograph upload." }, { status: 403 });
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const path = new URL(referer).pathname;
      if (path !== "/sell" && !path.startsWith("/sell/")) {
        return NextResponse.json({ error: "Unable to start photograph upload." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Unable to start photograph upload." }, { status: 403 });
    }
  }

  if (!hasCloudinaryEnv()) {
    return NextResponse.json({ error: "Photograph uploads are unavailable until Cloudinary is configured." }, { status: 400 });
  }

  const ip = clientIp(request.headers);
  if (tooManyHits(`seller-upload:${ip}`, 12, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many upload attempts. Please try again later." }, { status: 429 });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = cloudinaryFolder("sellers");
  const cloudinary = getCloudinary();
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!,
  );

  return NextResponse.json({
    timestamp,
    folder,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  });
}
