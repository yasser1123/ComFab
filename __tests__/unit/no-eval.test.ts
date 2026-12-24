import { afterAll, expect, it, vi } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validators";

// Zod tries `new Function("")` to see whether it may compile its schemas. The
// security policy forbids that, and the browser reports every attempt. It tries
// while the schemas are being built, so this has to be in place before the import.
const attempts = vi.hoisted(() => {
  const seen = vi.fn();
  vi.stubGlobal(
    "Function",
    class {
      constructor(...source: string[]) {
        seen(...source);
        throw new EvalError("blocked by the security policy");
      }
    }
  );
  return seen;
});

afterAll(() => vi.unstubAllGlobals());

it("checks forms without building code from text", () => {
  expect(
    loginSchema.safeParse({ email: "a@example.com", password: "long-enough" }).success
  ).toBe(true);
  expect(registerSchema.safeParse({}).success).toBe(false);
  expect(attempts).not.toHaveBeenCalled();
});
