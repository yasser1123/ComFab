import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach } from "vitest";

/**
 * Puts a component on a page and uses it, for test files that start with
 * `@vitest-environment jsdom`.
 */
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.innerHTML = "";
});

/** Show this, in place of what is there. The same component keeps its state. */
export async function show(element: ReactNode) {
  if (!root) {
    const container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  }
  await act(async () => root!.render(element));
}

export async function type(selector: string, value: string) {
  const input = document.querySelector<HTMLInputElement>(selector)!;
  await act(async () => {
    // React listens for the browser's own setter, not for `input.value = ...`.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
      input,
      value
    );
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

export function button(name: string) {
  const found = [...document.querySelectorAll("button")].find(
    (b) => (b.textContent?.trim() || b.title) === name
  );
  if (!found) throw new Error(`No button "${name}"`);
  return found;
}

export async function click(name: string) {
  await act(async () => button(name).click());
}

export const pageText = () => document.body.textContent ?? "";
