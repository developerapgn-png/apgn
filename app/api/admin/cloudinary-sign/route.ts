import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cloudinaryFolder, getCloudinary } from "@/lib/cloudinary";
import { hasCloudinaryEnv } from "@/lib/env";
import { isSameOrigin } from "@/lib/security";

const ALLOWED = new Set(["properties", "projects", "blogs", "settings", "pages", "gallery", "maps"]);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasCloudinaryEnv()) {
    return NextResponse.json({ error: "Cloudinary is not configured." }, { status: 400 });
  }

  const body = (await request.json()) as { folder?: string };
  const folderKey = body.folder && ALLOWED.has(body.folder) ? body.folder : "properties";
  const timestamp = Math.round(Date.now() / 1000);
  const folder = cloudinaryFolder(folderKey);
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
