export type Vec3 = [number, number, number];

export type NodeShape = "screen" | "gateway" | "function" | "database" | "queue";

export interface SystemNode {
  id: string;
  label: string;
  shape: NodeShape;
  position: Vec3;
}

/** The request flow drawn beside the page. */
export const nodes: SystemNode[] = [
  { id: "client", label: "Client", shape: "screen", position: [-2, 1.5, 0] },
  { id: "gateway", label: "API", shape: "gateway", position: [-0.6, 0.2, 0.6] },
  { id: "function", label: "Function", shape: "function", position: [1.2, 1.2, -0.4] },
  { id: "database", label: "Database", shape: "database", position: [1.8, -1.1, 0.4] },
  { id: "queue", label: "Queue", shape: "queue", position: [-0.7, -1.7, -0.5] },
];

/** Roughly how far each shape reaches from its centre. */
export const shapeRadius: Record<NodeShape, number> = {
  screen: 0.65,
  gateway: 0.5,
  function: 0.55,
  database: 0.6,
  queue: 0.55,
};

export const edges: [from: string, to: string][] = [
  ["client", "gateway"],
  ["gateway", "function"],
  ["function", "database"],
  ["function", "queue"],
  ["queue", "database"],
];

export function findNode(id: string): SystemNode {
  const node = nodes.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`Unknown node: ${id}`);
  return node;
}

/** The part of the line between two nodes that lies outside both shapes. */
export function connection(from: SystemNode, to: SystemNode, spread: number): [Vec3, Vec3] {
  const start = from.position.map((value) => value * spread);
  const end = to.position.map((value) => value * spread);
  const delta = end.map((value, axis) => value - start[axis]);
  const length = Math.hypot(...delta);
  const along = (distance: number) => start.map((value, axis) => value + (delta[axis] * distance) / length) as Vec3;
  return [along(shapeRadius[from.shape]), along(length - shapeRadius[to.shape])];
}

export interface Pose {
  rotationY: number;
  rotationX: number;
  /** How far the parts are pulled apart, as in an exploded drawing. */
  spread: number;
}

// Gentle angles, so the flow stays readable from left to right.
const keyframes: Pose[] = [
  { rotationY: -0.25, rotationX: 0.1, spread: 1 },
  { rotationY: 0.45, rotationX: 0.25, spread: 1.2 },
  { rotationY: -0.55, rotationX: -0.15, spread: 1.1 },
  { rotationY: 0.6, rotationX: 0.3, spread: 1.25 },
  { rotationY: -0.25, rotationX: 0.1, spread: 1 },
];

export const maxSpread = Math.max(...keyframes.map((pose) => pose.spread));

/** Radius of a sphere that holds the whole diagram at its most exploded. */
export const boundingRadius = Math.max(
  ...nodes.map((node) => Math.hypot(...node.position) * maxSpread + shapeRadius[node.shape]),
);

/** Scale at which the diagram fits the view at any rotation, with a margin for perspective. */
export function fitScale(width: number, height: number): number {
  return (Math.min(width, height) / 2 / boundingRadius) * 0.86;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The pose for a scroll position between 0 (top) and 1 (bottom). */
export function poseAt(progress: number): Pose {
  const scaled = Math.min(Math.max(progress, 0), 1) * (keyframes.length - 1);
  const index = Math.min(Math.floor(scaled), keyframes.length - 2);
  const [from, to, t] = [keyframes[index], keyframes[index + 1], scaled - index];
  return {
    rotationY: mix(from.rotationY, to.rotationY, t),
    rotationX: mix(from.rotationX, to.rotationX, t),
    spread: mix(from.spread, to.spread, t),
  };
}
