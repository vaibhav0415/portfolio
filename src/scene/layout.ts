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
  { id: "client", label: "Client", shape: "screen", position: [-3.2, 1.6, 0] },
  { id: "gateway", label: "API", shape: "gateway", position: [-1, 0.4, 0.8] },
  { id: "function", label: "Function", shape: "function", position: [1.2, 1.2, -0.4] },
  { id: "database", label: "Database", shape: "database", position: [2.8, -0.8, 0.6] },
  { id: "queue", label: "Queue", shape: "queue", position: [0, -1.8, -0.8] },
];

/** Roughly how far each shape reaches from its centre. */
export const shapeRadius: Record<NodeShape, number> = {
  screen: 0.75,
  gateway: 0.6,
  function: 0.65,
  database: 0.7,
  queue: 0.65,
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
export function connection(from: SystemNode, to: SystemNode): [Vec3, Vec3] {
  const delta = to.position.map((value, axis) => value - from.position[axis]);
  const length = Math.hypot(...delta);
  const along = (distance: number) => from.position.map((value, axis) => value + (delta[axis] * distance) / length) as Vec3;
  return [along(shapeRadius[from.shape]), along(length - shapeRadius[to.shape])];
}

export interface Pose {
  rotationY: number;
  rotationX: number;
  /** How far the parts are pulled apart, as in an exploded drawing. */
  spread: number;
}

const keyframes: Pose[] = [
  { rotationY: -0.3, rotationX: 0.1, spread: 1 },
  { rotationY: 0.9, rotationX: 0.35, spread: 1.5 },
  { rotationY: 2.4, rotationX: -0.15, spread: 1.2 },
  { rotationY: 3.8, rotationX: 0.5, spread: 1.7 },
  { rotationY: Math.PI * 2 - 0.3, rotationX: 0.1, spread: 1 },
];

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
