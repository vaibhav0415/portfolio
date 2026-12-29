import { Component, lazy, Suspense, type ReactNode } from "react";
import { prefersReducedMotion, supportsWebGL } from "./support";

// Loaded separately, so the text appears without waiting for three.js.
const BlueprintScene = lazy(() => import("./BlueprintScene"));

/** The drawing is decoration, so a 3D failure must never take the page down. */
class Silent extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Backdrop({ dark }: { dark: boolean }) {
  if (!supportsWebGL()) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-25 lg:top-16 lg:left-[57%] lg:opacity-100">
      <Silent>
        <Suspense fallback={null}>
          <BlueprintScene dark={dark} still={prefersReducedMotion()} />
        </Suspense>
      </Silent>
    </div>
  );
}
