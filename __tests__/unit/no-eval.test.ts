import { afterEach, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllGlobals());

it("checks forms without building code from text", async () => {
  // Zod tries `new Function("")` to see whether it may compile its schemas. The
  // security policy forbids that, and the browser reports every attempt.
  const attempts = vi.fn();
  vi.stubGlobal(
    "Function",
    class {
      constructor(...source: string[]) {
        attempts(...source);
        throw new EvalError("blocked by the security policy");
      }
    }
  );

  vi.resetModules();
  const { loginSchema, registerSchema } = await import("@/lib/validators");

  expect(
    loginSchema.safeParse({ email: "a@example.com", password: "long-enough" }).success
  ).toBe(true);
  expect(registerSchema.safeParse({}).success).toBe(false);
  expect(attempts).not.toHaveBeenCalled();
});
