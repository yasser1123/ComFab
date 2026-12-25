"use client";

import { CldUploadWidget, type CloudinaryUploadWidgetResults } from "next-cloudinary";
import Image from "next/image";
import { X, Upload, ImagePlus, GripVertical } from "lucide-react";
import { useCallback } from "react";

/**
 * The upload button throws when either of these is missing, and takes the whole
 * form down with it. Next puts the values in at build time, and only where they
 * are written out in full like this.
 */
const canReachCloudinary = () =>
  Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY
  );

interface CloudinaryUploadProps {
  /** Currently uploaded image URLs */
  images: string[];
  /** Called when images change (add/remove/reorder) */
  onImagesChange: (images: string[]) => void;
  /** Max number of images allowed */
  maxImages?: number;
  /** Cloudinary folder to upload into */
  folder?: string;
  /** Label text */
  label?: string;
  /** Help text displayed below the upload area */
  helpText?: string;
}

interface CloudinaryUploadInfo {
  secure_url: string;
  public_id: string;
  format: string;
  width: number;
  height: number;
}

export function CloudinaryUploadWidget({
  images,
  onImagesChange,
  maxImages = 8,
  folder = "comfab/products",
  label = "Product Images",
  helpText,
}: CloudinaryUploadProps) {
  const handleUploadSuccess = useCallback(
    (result: CloudinaryUploadWidgetResults) => {
      if (result.info && typeof result.info !== "string") {
        const info = result.info as CloudinaryUploadInfo;
        const url = info.secure_url;
        if (!images.includes(url)) {
          onImagesChange([...images, url]);
        }
      }
    },
    [images, onImagesChange]
  );

  const removeImage = useCallback(
    (index: number) => {
      onImagesChange(images.filter((_, i) => i !== index));
    },
    [images, onImagesChange]
  );

  const moveImage = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (toIndex < 0 || toIndex >= images.length) return;
      const updated = [...images];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      onImagesChange(updated);
    },
    [images, onImagesChange]
  );

  const canUploadMore = images.length < maxImages;

  return (
    <div className="space-y-3">
      {label && (
        <label className="block text-sm font-semibold text-[var(--on-surface)]">
          {label}
          <span className="text-xs font-normal text-[var(--outline)] ml-2">
            ({images.length}/{maxImages})
          </span>
        </label>
      )}

      {/* ── Thumbnail Grid ─────────────────────────────────────── */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((url, index) => (
            <div
              key={url}
              className="group relative aspect-square rounded-xl overflow-hidden border-2 border-[var(--outline-variant)]/20 bg-[var(--surface-container-low)] shadow-sm hover:shadow-md transition-all"
            >
              <Image
                src={url}
                alt={`Upload ${index + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              />

              {/* Overlay controls */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {/* Badge: primary image */}
                {index === 0 && (
                  <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-white/90 text-[var(--primary)] px-2 py-0.5 rounded-md shadow">
                    Main
                  </span>
                )}

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-colors"
                  title="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Reorder controls */}
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                  <div className="flex gap-1">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => moveImage(index, index - 1)}
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center text-xs font-bold shadow transition-colors"
                        title="Move left"
                      >
                        ←
                      </button>
                    )}
                    {index < images.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveImage(index, index + 1)}
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center text-xs font-bold shadow transition-colors"
                        title="Move right"
                      >
                        →
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-white/70">
                    <GripVertical className="h-3 w-3" />
                    <span className="text-[10px] font-medium">{index + 1}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Upload Button / Drop Zone ──────────────────────────── */}
      {canUploadMore && !canReachCloudinary() && (
        <div className="w-full border-2 border-dashed border-[var(--outline-variant)]/30 rounded-xl p-6 text-center">
          <p className="text-sm font-semibold text-[var(--on-surface)]">
            Uploading images is not set up
          </p>
          <p className="text-xs text-[var(--outline)] mt-0.5">
            The rest of the form works. The Cloudinary settings are missing.
          </p>
        </div>
      )}
      {canUploadMore && canReachCloudinary() && (
        <CldUploadWidget
          signatureEndpoint="/api/cloudinary/sign"
          options={{
            folder,
            maxFiles: maxImages - images.length,
            multiple: true,
            resourceType: "image",
            sources: ["local", "url", "camera"],
            maxFileSize: 10_000_000, // 10MB
            clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "avif"],
            cropping: false,
            showAdvancedOptions: false,
            styles: {
              palette: {
                window: "#FFFFFF",
                windowBorder: "#90A0B3",
                tabIcon: "#0078FF",
                menuIcons: "#5A616A",
                textDark: "#000000",
                textLight: "#FFFFFF",
                link: "#0078FF",
                action: "#FF620C",
                inactiveTabIcon: "#0E2F5A",
                error: "#F44235",
                inProgress: "#0078FF",
                complete: "#20B832",
                sourceBg: "#E4EBF1",
              },
            },
          }}
          onSuccess={handleUploadSuccess}
        >
          {({ open }) => (
            <button
              type="button"
              onClick={() => open()}
              className="w-full border-2 border-dashed border-[var(--outline-variant)]/30 hover:border-[var(--primary)]/50 rounded-xl p-6 transition-all duration-200 hover:bg-[var(--primary)]/[0.03] group cursor-pointer"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 flex items-center justify-center group-hover:bg-[var(--primary)]/20 transition-colors">
                  {images.length === 0 ? (
                    <Upload className="h-5 w-5 text-[var(--primary)]" />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-[var(--primary)]" />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-[var(--on-surface)]">
                    {images.length === 0
                      ? "Upload Images"
                      : "Add More Images"}
                  </p>
                  <p className="text-xs text-[var(--outline)] mt-0.5">
                    Click to browse or drag & drop • JPG, PNG, WebP • Max 10MB
                  </p>
                </div>
              </div>
            </button>
          )}
        </CldUploadWidget>
      )}

      {helpText && (
        <p className="text-[10px] text-[var(--outline)]">{helpText}</p>
      )}
    </div>
  );
}
