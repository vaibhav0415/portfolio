import { describe, expect, it } from "vitest";
import { edges, nodePosition, nodes, poseAt } from "../src/scene/layout";

describe("system diagram", () => {
  it("connects only nodes that exist", () => {
    for (const edge of edges) for (const id of edge) expect(() => nodePosition(id)).not.toThrow();
    expect(new Set(nodes.map((node) => node.id)).size).toBe(nodes.length);
  });

  it("keeps the scroll pose within the first and last keyframes", () => {
    expect(poseAt(-1)).toEqual(poseAt(0));
    expect(poseAt(2)).toEqual(poseAt(1));
  });

  it("changes smoothly while scrolling", () => {
    for (let step = 1; step <= 100; step++) {
      const change = Math.abs(poseAt(step / 100).rotationY - poseAt((step - 1) / 100).rotationY);
      expect(change).toBeLessThan(0.15);
    }
  });
});
