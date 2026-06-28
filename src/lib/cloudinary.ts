import { v2 as cloudinary } from "cloudinary";

/**
 * Cloudinary, env değişkenlerinden yapılandırılır.
 * .env dosyasına şunları yaz:
 *   CLOUDINARY_CLOUD_NAME=...
 *   CLOUDINARY_API_KEY=...
 *   CLOUDINARY_API_SECRET=...
 *
 * Alternatif olarak tek satır CLOUDINARY_URL=cloudinary://key:secret@cloud_name
 * de yeterlidir (SDK bunu otomatik okur).
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET)
  );
}

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

const FOLDER = process.env.CLOUDINARY_FOLDER || "collect-items";

export async function uploadImage(dataUri: string): Promise<UploadedImage> {
  const res = await cloudinary.uploader.upload(dataUri, {
    folder: FOLDER,
    resource_type: "image",
  });
  return {
    url: res.secure_url,
    publicId: res.public_id,
    width: res.width,
    height: res.height,
  };
}

export async function deleteImage(publicId: string) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Görsel zaten silinmiş olabilir; sessizce geç.
  }
}

export { cloudinary };
