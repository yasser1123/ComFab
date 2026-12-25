// @vitest-environment jsdom
/** The delete button in the admin's list of stories. */

import { beforeEach, expect, it, vi } from "vitest";
import AdminStoriesPage from "@/app/admin/success-stories/page";
import { button, click, show } from "./render";

const { refresh, list } = vi.hoisted(() => ({ refresh: vi.fn(), list: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }), redirect: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  auth: async () => ({ user: { id: "1", role: "admin" } }),
}));
vi.mock("@/lib/services/stories.service", () => ({ successStoriesService: { list } }));

const STORY = { id: "story-1", title: "Test", titleAr: "قصة تجريبية", status: "draft" };

const confirm = vi.fn();
const alert = vi.fn();
const fetch = vi.fn();

beforeEach(async () => {
  for (const mock of [refresh, confirm, alert, fetch]) mock.mockReset();
  vi.stubGlobal("confirm", confirm);
  vi.stubGlobal("alert", alert);
  vi.stubGlobal("fetch", fetch);
  list.mockResolvedValue([STORY]);
  await show(await AdminStoriesPage());
});

it("asks first, and a no deletes nothing", async () => {
  confirm.mockReturnValue(false);
  await click("حذف");

  expect(confirm.mock.calls[0][0]).toContain("قصة تجريبية");
  expect(fetch).not.toHaveBeenCalled();
});

it("deletes with the endpoint there is, then loads the list again", async () => {
  confirm.mockReturnValue(true);
  fetch.mockResolvedValue(Response.json({ success: true }));
  await click("حذف");

  expect(fetch).toHaveBeenCalledWith("/api/success-stories/story-1", { method: "DELETE" });
  expect(refresh).toHaveBeenCalled();
  expect(alert).not.toHaveBeenCalled();
});

it.each([
  ["the server refuses", async () => Response.json({ error: "x" }, { status: 500 })],
  ["there is no connection", () => Promise.reject(new TypeError("Failed to fetch"))],
])("says so when %s, and can be pressed again", async (_, answer) => {
  confirm.mockReturnValue(true);
  fetch.mockImplementation(answer);
  await click("حذف");

  expect(alert.mock.calls[0][0]).toContain("تعذر حذف القصة");
  expect(refresh).not.toHaveBeenCalled();
  expect(button("حذف").disabled).toBe(false);
});
