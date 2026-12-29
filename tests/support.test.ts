import { afterEach, expect, it, vi } from "vitest";
import { supportsWebGL } from "../src/scene/support";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("opens only one WebGL context, however often it is asked", () => {
  vi.stubGlobal("WebGL2RenderingContext", class {});
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue({ getExtension: () => null } as never);

  expect(supportsWebGL()).toBe(true);
  expect(supportsWebGL()).toBe(true);
  expect(getContext).toHaveBeenCalledTimes(1);
});
