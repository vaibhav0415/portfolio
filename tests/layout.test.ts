import { describe, expect, it } from "vitest";
import { boundingRadius, connection, edges, findNode, fitScale, maxSpread, nodes, poseAt, shapeRadius } from "../src/scene/layout";

const distance = (a: number[], b: number[]) => Math.hypot(...a.map((value, axis) => value - b[axis]));

describe("system diagram", () => {
  it("connects only nodes that exist", () => {
    for (const edge of edges) for (const id of edge) expect(() => findNode(id)).not.toThrow();
    expect(new Set(nodes.map((node) => node.id)).size).toBe(nodes.length);
  });

  it.each(edges)("stops the %s to %s line at the edge of each shape", (from, to) => {
    for (const spread of [1, maxSpread]) {
      const [start, end] = connection(findNode(from), findNode(to), spread);
      const centre = (id: string) => findNode(id).position.map((value) => value * spread);
      expect(distance(start, centre(from))).toBeCloseTo(shapeRadius[findNode(from).shape]);
      expect(distance(end, centre(to))).toBeCloseTo(shapeRadius[findNode(to).shape]);
    }
  });

  it("fits inside narrow and wide views", () => {
    for (const [width, height] of [[4, 9], [12, 8]]) {
      expect(boundingRadius * fitScale(width, height)).toBeLessThan(Math.min(width, height) / 2);
    }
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
