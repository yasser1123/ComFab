import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Parameters this endpoint is willing to sign.
 *
 * A signature is a capability: whatever is signed here can be executed against
 * the Cloudinary account. Anything not on this list is dropped before signing
 * rather than rejected, because the upload widget adds its own bookkeeping
 * fields and the set varies by version.
 *
 * Deliberately absent:
 *   overwrite, invalidate  — would allow replacing existing assets in place
 *   public_id              — combined with overwrite, lets a caller target any
 *                            existing asset by name
 *   type                   — where and how the file is delivered. An upload that
 *                            sends one does not match the signature
 *   resource_type          — cannot be pinned here. It is part of the upload
 *                            address, which Cloudinary leaves out of the
 *                            signature: whoever holds one can also upload a video
 *                            or a raw file. That only admins get one is the guard
 *   notification_url       — would turn uploads into an SSRF trigger
 */
const SIGNABLE_KEYS = [
  "timestamp",
  "folder",
  "source",
  "upload_preset",
  "tags",
  "context",
  "eager",
  "transformation",
] as const;

/** Uploads are confined to these folder trees. */
const ALLOWED_FOLDER_PREFIXES = ["comfab/products", "comfab/stories"];

const paramsSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean()])
);

/**
 * POST /api/cloudinary/sign — sign upload parameters for the admin media widget.
 *
 * Admin only. The API secret never leaves the server, but the *capability* it
 * grants is what this route hands out, so it is gated and narrowed.
 */
export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!apiSecret) {
      logger.error("[cloudinary/sign] CLOUDINARY_API_SECRET is not set");
      return NextResponse.json(
        { error: "Upload is not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = paramsSchema.safeParse(body?.paramsToSign);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid paramsToSign" },
        { status: 400 }
      );
    }

    const requested = parsed.data;

    const folder = String(requested.folder ?? "");
    const folderAllowed = ALLOWED_FOLDER_PREFIXES.some(
      (prefix) => folder === prefix || folder.startsWith(`${prefix}/`)
    );

    if (!folderAllowed) {
      return NextResponse.json(
        { error: "Uploads are not permitted to that folder" },
        { status: 400 }
      );
    }

    // Drop everything not explicitly signable, then pin the folder we validated.
    const paramsToSign: Record<string, string | number | boolean> = {};
    for (const key of SIGNABLE_KEYS) {
      if (requested[key] !== undefined) paramsToSign[key] = requested[key];
    }
    paramsToSign.folder = folder;

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret
    );

    // Return the exact parameter set that was signed. The signature is only
    // valid for these, so the client cannot substitute its own.
    return NextResponse.json({ signature, paramsToSign });
  } catch (error) {
    logger.error("POST /api/cloudinary/sign error:", error);
    return NextResponse.json(
      { error: "Failed to generate signature" },
      { status: 500 }
    );
  }
}
