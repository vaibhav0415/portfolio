let webgl: boolean | undefined;

/**
 * Checked once: every probe opens a WebGL context, and browsers drop the oldest
 * context (the drawing itself) when too many are open.
 */
export function supportsWebGL(): boolean {
  // Checked first because test environments have no WebGL at all.
  if (typeof WebGL2RenderingContext === "undefined") return false;
  if (webgl === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
