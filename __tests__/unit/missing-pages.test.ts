import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import CategoryLayout from "@/app/(storefront)/categories/[slug]/layout";
import ProductLayout from "@/app/(storefront)/products/[slug]/layout";
import StoryLayout from "@/app/(storefront)/success-stories/[id]/layout";
import VideoLayout from "@/app/(storefront)/videos/[id]/layout";
import { getPublishedStory, successStoriesService } from "@/lib/services/stories.service";
import { getPublishedVideo, videoService } from "@/lib/services/video.service";

const { isListed, getCategory } = vi.hoisted(() => ({
  isListed: vi.fn(),
  getCategory: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/services/product.service", () => ({ productService: { isListed } }));
vi.mock("@/lib/services/category.service", () => ({
  categoryService: { getBySlug: getCategory },
}));

const STOREFRONT = path.resolve("src/app/(storefront)");
const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

const PROPS = {
  children: "the page",
  params: Promise.resolve({ slug: "some-slug" }),
};

const ID = "00000000-0000-4000-8000-000000000001";
const ID_PROPS = { children: "the page", params: Promise.resolve({ id: ID }) };

const getStory = vi.spyOn(successStoriesService, "getById");
const getVideo = vi.spyOn(videoService, "getById");

const FOUND = { id: ID, status: "published", isPublished: true };

describe.each([
  ["products", isListed, () => ProductLayout(PROPS)],
  ["categories", getCategory, () => CategoryLayout(PROPS)],
  ["success-stories", getStory as Mock, () => StoryLayout(ID_PROPS)],
  ["videos", getVideo as Mock, () => VideoLayout(ID_PROPS)],
])("a missing page under /%s", (folder, lookup, open) => {
  beforeEach(() => {
    lookup.mockReset();
  });

  it("is refused by the layout, and a real one is let through", async () => {
    lookup.mockResolvedValue(null);
    await expect(open()).rejects.toMatchObject(NOT_FOUND);

    lookup.mockResolvedValue(FOUND);
    expect(await open()).toBe("the page");
  });

  it("is not called missing when the database is what failed", async () => {
    lookup.mockRejectedValue(new Error("connection lost"));
    await expect(open()).rejects.toThrow("connection lost");
  });

  // A loading.tsx in any folder above starts sending the page, with status 200,
  // before the layout has decided.
  it("is decided before anything is sent", () => {
    for (const above of [path.join(STOREFRONT, folder), STOREFRONT, path.dirname(STOREFRONT)]) {
      expect(existsSync(path.join(above, "loading.tsx")), above).toBe(false);
    }
  });
});

describe.each([
  ["story", getStory as Mock, getPublishedStory],
  ["video", getVideo as Mock, getPublishedVideo],
])("a %s", (_, lookup, get) => {
  beforeEach(() => {
    lookup.mockReset();
  });

  it("that is not published is not there for the shop", async () => {
    lookup.mockResolvedValue({ id: ID, status: "draft", isPublished: false });
    expect(await get(ID)).toBeNull();
    lookup.mockResolvedValue(FOUND);
    expect(await get(ID)).toBe(FOUND);
  });

  // Postgres answers such an id with an error, which would be a 500.
  it("with an id that cannot exist is missing, without asking", async () => {
    expect(await get("no-such-thing")).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
  });
});
