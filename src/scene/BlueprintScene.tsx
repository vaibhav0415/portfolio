import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Label } from "./Label";
import { connection, edges, findNode, fitScale, nodes, poseAt, shapeRadius, type NodeShape, type SystemNode } from "./layout";

interface Colors {
  line: string;
  packet: string;
  label: string;
}

const geometries: Record<NodeShape, () => THREE.BufferGeometry> = {
  screen: () => new THREE.BoxGeometry(1.1, 0.75, 0.12),
  gateway: () => new THREE.OctahedronGeometry(0.5),
  function: () => new THREE.IcosahedronGeometry(0.55),
  database: () => new THREE.CylinderGeometry(0.45, 0.45, 0.75, 14, 3),
  queue: () => new THREE.TorusGeometry(0.4, 0.13, 8, 20),
};

function Node({ node, colors }: { node: SystemNode; colors: Colors }) {
  const lines = useMemo(() => {
    const solid = geometries[node.shape]();
    const outline = new THREE.EdgesGeometry(solid);
    solid.dispose();
    return outline;
  }, [node.shape]);
  useEffect(() => () => lines.dispose(), [lines]);

  return (
    <>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={colors.line} />
      </lineSegments>
      <Label text={node.label} color={colors.label} y={-shapeRadius[node.shape] - 0.25} />
    </>
  );
}

/** The line between two nodes, with a packet travelling along it. */
function Connection({ from, to, colors, offset }: { from: string; to: string; colors: Colors; offset: number }) {
  const packet = useRef<THREE.Group>(null);
  // Built at spread 1; the parent stretches it together with the node positions.
  const [start, end] = useMemo(() => {
    const [a, b] = connection(findNode(from), findNode(to), 1);
    return [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  }, [from, to]);
  const path = useMemo(() => new THREE.BufferGeometry().setFromPoints([start, end]), [start, end]);
  useEffect(() => () => path.dispose(), [path]);

  useFrame(({ clock }) => {
    packet.current?.position.lerpVectors(start, end, (clock.elapsedTime * 0.35 + offset) % 1);
  });

  return (
    <>
      <lineSegments geometry={path}>
        <lineBasicMaterial color={colors.line} transparent opacity={0.4} />
      </lineSegments>
      <group ref={packet} position={start}>
        <mesh>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshBasicMaterial color={colors.packet} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshBasicMaterial color={colors.packet} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

/** Rotates and pulls apart the diagram as the page scrolls. */
function System({ colors, still }: { colors: Colors; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const parts = useRef<(THREE.Group | null)[]>([]);
  const links = useRef<THREE.Group>(null);
  const spread = useRef(1);
  const scale = useThree((state) => fitScale(state.viewport.width, state.viewport.height));
  const invalidate = useThree((state) => state.invalidate);

  // With reduced motion nothing loops, so draw again when the theme changes.
  useEffect(() => invalidate(), [colors, invalidate]);

  useFrame((_, delta) => {
    const target = group.current;
    if (!target || still) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pose = poseAt(scrollable > 0 ? window.scrollY / scrollable : 0);
    const ease = 1 - Math.exp(-4 * delta);
    target.rotation.y += (pose.rotationY - target.rotation.y) * ease;
    target.rotation.x += (pose.rotationX - target.rotation.x) * ease;
    spread.current += (pose.spread - spread.current) * ease;
    // Parts move apart but keep their size.
    parts.current.forEach((part, index) => part?.position.set(...nodes[index].position).multiplyScalar(spread.current));
    links.current?.scale.setScalar(spread.current);
  });

  return (
    <group scale={scale}>
      <group ref={group} rotation={[0.1, -0.25, 0]}>
        {nodes.map((node, index) => (
          <group
            key={node.id}
            ref={(part) => {
              parts.current[index] = part;
            }}
            position={node.position}
          >
            <Node node={node} colors={colors} />
          </group>
        ))}
        <group ref={links}>
          {edges.map(([from, to], index) => (
            <Connection key={`${from}-${to}`} from={from} to={to} colors={colors} offset={index / edges.length} />
          ))}
        </group>
      </group>
    </group>
  );
}

export default function BlueprintScene({ dark, still }: { dark: boolean; still: boolean }) {
  const colors = useMemo<Colors>(
    () =>
      dark
        ? { line: "#7dd3fc", packet: "#fbbf24", label: "#e8f1fb" }
        : { line: "#0b5cad", packet: "#b06a12", label: "#0f2137" },
    [dark],
  );

  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 50 }} dpr={[1, 1.5]} frameloop={still ? "demand" : "always"}>
      <System colors={colors} still={still} />
    </Canvas>
  );
}
