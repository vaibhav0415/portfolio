import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { edges, nodePosition, nodes, poseAt, type NodeShape } from "./layout";

interface Colors {
  line: string;
  packet: string;
}

const geometries: Record<NodeShape, () => THREE.BufferGeometry> = {
  screen: () => new THREE.BoxGeometry(1.3, 0.9, 0.12),
  gateway: () => new THREE.OctahedronGeometry(0.6),
  function: () => new THREE.IcosahedronGeometry(0.65),
  database: () => new THREE.CylinderGeometry(0.55, 0.55, 0.9, 14, 3),
  queue: () => new THREE.TorusGeometry(0.45, 0.16, 8, 20),
};

function Wireframe({ shape, color }: { shape: NodeShape; color: string }) {
  const lines = useMemo(() => {
    const solid = geometries[shape]();
    const outline = new THREE.EdgesGeometry(solid);
    solid.dispose();
    return outline;
  }, [shape]);
  useEffect(() => () => lines.dispose(), [lines]);

  return (
    <lineSegments geometry={lines}>
      <lineBasicMaterial color={color} transparent opacity={0.9} />
    </lineSegments>
  );
}

function Connection({ from, to, colors, offset }: { from: string; to: string; colors: Colors; offset: number }) {
  const packet = useRef<THREE.Mesh>(null);
  const [start, end] = useMemo(
    () => [new THREE.Vector3(...nodePosition(from)), new THREE.Vector3(...nodePosition(to))],
    [from, to],
  );
  const path = useMemo(() => new THREE.BufferGeometry().setFromPoints([start, end]), [start, end]);
  useEffect(() => () => path.dispose(), [path]);

  useFrame(({ clock }) => {
    packet.current?.position.lerpVectors(start, end, (clock.elapsedTime * 0.35 + offset) % 1);
  });

  return (
    <>
      <lineSegments geometry={path}>
        <lineBasicMaterial color={colors.line} transparent opacity={0.35} />
      </lineSegments>
      <mesh ref={packet} position={start}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshBasicMaterial color={colors.packet} />
      </mesh>
    </>
  );
}

/** Rotates and pulls apart the diagram as the page scrolls. */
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
            <Wireframe shape={node.shape} color={colors.line} />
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
    () => (dark ? { line: "#7dd3fc", packet: "#fbbf24" } : { line: "#0b5cad", packet: "#92500a" }),
    [dark],
  );

  return (
    <Canvas camera={{ position: [0, 0, 9], fov: 50 }} dpr={[1, 1.5]} frameloop={still ? "demand" : "always"}>
      <System colors={colors} still={still} />
    </Canvas>
  );
}
