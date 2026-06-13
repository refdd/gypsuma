import { NextResponse } from "next/server";
import type { UploadApiResponse } from "cloudinary";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { cloudinary, CLOUDINARY_FOLDER } from "@/lib/cloudinary";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export interface UploadedImage {
  url: string;
  publicId: string;
}

/** List previously uploaded images so admins can reuse them. */
export async function GET() {
  try {
    const result = await cloudinary.api.resources({
      type: "upload",
      prefix: `${CLOUDINARY_FOLDER}/`,
      max_results: 60,
      direction: "desc",
    });
    const images: UploadedImage[] = result.resources.map(
      (resource: { secure_url: string; public_id: string }) => ({
        url: resource.secure_url,
        publicId: resource.public_id,
      }),
    );
    return NextResponse.json(images);
  } catch (error) {
    return handleApiError(error);
  }
}

/** Upload a single image (multipart form field "file") to Cloudinary. */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return jsonError("No file provided.", 400);
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return jsonError("Only JPEG, PNG, WebP or AVIF images are allowed.", 400);
    }
    if (file.size > MAX_FILE_SIZE) {
      return jsonError("Image is too large (max 5 MB).", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: CLOUDINARY_FOLDER, resource_type: "image" },
          (error, result) => {
            if (error || !result) reject(error ?? new Error("Upload failed"));
            else resolve(result);
          },
        )
        .end(buffer);
    });

    const image: UploadedImage = {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    };
    return NextResponse.json(image, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
