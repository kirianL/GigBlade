import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

import { unauthorized, validationError } from "@/domain/errors";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import { getRuntime } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import { requirePanelActor } from "@/lib/http/panel-request";
import { createRequestId } from "@/lib/http/request-id";
import {
  jsonWithTenantCors,
  tenantApiPreflight,
  withTenantCors,
} from "@/lib/http/tenant-api-cors";

export const runtime = "nodejs";

const MAX_INPUT_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_STORED_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export function OPTIONS(request: Request) {
  return tenantApiPreflight(request);
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const actor = await requirePanelActor(request);
    const formData = await request.formData();
    const file = formData.get("file");
    const slug = String(formData.get("slug") ?? "").trim().toLowerCase();

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw validationError("El identificador de artista no es válido.");
    }
    if (actor.role !== "platform" && actor.slug !== slug) {
      throw unauthorized("No podés editar las fotos de este artista.");
    }
    if (!(file instanceof File)) {
      throw validationError("Seleccioná una imagen.");
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      throw validationError("Usá una imagen JPG, PNG, WebP o AVIF.");
    }
    if (file.size === 0 || file.size > MAX_INPUT_IMAGE_BYTES) {
      throw validationError("La imagen debe pesar menos de 15 MB.");
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const optimizedBuffer = await sharp(rawBuffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toBuffer();

    if (optimizedBuffer.length === 0 || optimizedBuffer.length > MAX_STORED_IMAGE_BYTES) {
      throw validationError("No se pudo optimizar la imagen por debajo de 5 MB.");
    }

    const objectPath = `sites/${slug}/${randomUUID()}.webp`;
    let url: string;

    if (getRuntime() === "real") {
      const supabase = createSupabaseAdminClient();
      const bucket = "site-images";
      const { error: bucketError } = await supabase.storage.createBucket(bucket, {
        public: true,
        allowedMimeTypes: [...ALLOWED_MIME_TYPES],
        fileSizeLimit: MAX_STORED_IMAGE_BYTES,
      });
      if (bucketError && !/already exists/i.test(bucketError.message)) {
        throw bucketError;
      }
      const { error } = await supabase.storage
        .from(bucket)
        .upload(objectPath, optimizedBuffer, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });
      if (error) throw error;
      url = supabase.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl;
    } else {
      const outputPath = join(process.cwd(), "public", ...objectPath.split("/"));
      await mkdir(dirname(outputPath), { recursive: true });
      await writeFile(outputPath, optimizedBuffer);
      url = `/${objectPath}`;
    }

    return jsonWithTenantCors(request, { url }, { requestId });
  } catch (error) {
    return withTenantCors(request, errorResponse(error, requestId));
  }
}
