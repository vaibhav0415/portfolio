import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

/** Keeps an object the same size while the diagram around it is zoomed. */
export function useFixedSize<T extends THREE.Object3D>(width = 1, height = width) {
  const ref = useRef<T>(null);
  const zoom = useRef(new THREE.Vector3());

  useFrame(() => {
    const object = ref.current;
    if (!object?.parent) return;
    const { x } = object.parent.getWorldScale(zoom.current);
    object.scale.set(width / x, height / x, 1 / x);
  });

  return ref;
}
