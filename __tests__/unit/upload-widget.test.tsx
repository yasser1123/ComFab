import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProductForm } from "@/components/admin/ProductForm";
import { CloudinaryUploadWidget } from "@/components/ui/CloudinaryUploadWidget";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const widget = (images: string[]) =>
  renderToString(<CloudinaryUploadWidget images={images} onImagesChange={() => {}} />);

const NOT_SET_UP = "Uploading images is not set up";

afterEach(() => vi.unstubAllEnvs());

describe.each([
  ["name", "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"],
  ["API key", "NEXT_PUBLIC_CLOUDINARY_API_KEY"],
])("without a Cloudinary %s", (_, missing) => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "demo-not-real");
    vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_API_KEY", "demo-not-real");
    vi.stubEnv(missing, undefined);
  });

  it("the product form still opens", () => {
    const form = renderToString(<ProductForm categories={[]} />);
    expect(form).toContain("Create Product");
    expect(form).toContain(NOT_SET_UP);
  });

  it("shows the images there are, and a note in place of the button", () => {
    const html = widget(["/catalogue/burn-vest.webp"]);
    expect(html).toContain("burn-vest.webp");
    expect(html).toContain("Remove image");
    expect(html).toContain(NOT_SET_UP);
    expect(html).not.toContain("Add More Images");
  });
});

it("offers uploading once both are there", () => {
  vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "demo-not-real");
  vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_API_KEY", "demo-not-real");
  const html = widget([]);
  expect(html).toContain("Upload Images");
  expect(html).not.toContain(NOT_SET_UP);
});
