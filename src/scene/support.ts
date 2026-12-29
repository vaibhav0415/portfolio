export function supportsWebGL(): boolean {
  // Checked first because test environments have no WebGL at all.
  if (typeof WebGL2RenderingContext === "undefined") return false;
  return document.createElement("canvas").getContext("webgl2") !== null;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
