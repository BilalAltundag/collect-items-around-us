import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { uploadImage, isCloudinaryConfigured } from "@/lib/cloudinary";
import { ok, badRequest, toErrorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return badRequest("Dosya bulunamadı");
    }
    if (!file.type.startsWith("image/")) {
      return badRequest("Sadece resim dosyaları yüklenebilir");
    }
    if (file.size > MAX_BYTES) {
      return badRequest("Dosya çok büyük (en fazla 10MB)");
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    // Cloudinary yapılandırılmışsa oraya yükle (önerilen / production).
    if (isCloudinaryConfigured()) {
      const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;
      const uploaded = await uploadImage(dataUri);
      return ok(uploaded);
    }

    // Aksi halde local geliştirme için public/uploads klasörüne kaydet.
    const ext = EXT_BY_TYPE[file.type] ?? "bin";
    const filename = `${randomUUID()}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), bytes);

    return ok({
      url: `/uploads/${filename}`,
      publicId: null,
      width: null,
      height: null,
      local: true,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
