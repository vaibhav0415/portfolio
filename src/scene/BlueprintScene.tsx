import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Label } from "./Label";
import { useFixedSize } from "./useFixedSize";
import { connection, edges, findNode, nodes, poseAt, shapeRadius, type NodeShape, type SystemNode } from "./layout";

interface Colors {
  line: string;
  packet: string;
  label: string;
}

const geometries: Record<NodeShape, () => THREE.BufferGeometry> = {
  screen: () => new THREE.BoxGeometry(1.3, 0.9, 0.12),
  gateway: () => new THREE.OctahedronGeometry(0.6),
  function: () => new THREE.IcosahedronGeometry(0.65),
  database: () => new THREE.CylinderGeometry(0.55, 0.55, 0.9, 14, 3),
  queue: () => new THREE.TorusGeometry(0.45, 0.16, 8, 20),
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
  const packet = useFixedSize<THREE.Group>();
  const [start, end] = useMemo(() => {
    const [a, b] = connection(findNode(from), findNode(to));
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

/** Rotates and enlarges the diagram as the page scrolls. */
function System({ colors, still }: { colors: Colors; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const wide = useThree((state) => state.size.width >= 1024);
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
    const scale = target.scale.x + ((wide ? 1 : 0.7) * pose.spread - target.scale.x) * ease;
    target.scale.setScalar(scale);
  });

  return (
    <group position={[wide ? 2.6 : 0, 0, 0]}>
      <group ref={group} rotation={[0.1, -0.3, 0]} scale={wide ? 1 : 0.7}>
        {nodes.map((node) => (
          <group key={node.id} position={node.position}>
            <Node node={node} colors={colors} />
          </group>
        ))}
        {edges.map(([from, to], index) => (
          <Connection key={`${from}-${to}`} from={from} to={to} colors={colors} offset={index / edges.length} />
        ))}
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
