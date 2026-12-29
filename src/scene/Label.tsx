import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFixedSize } from "./useFixedSize";

const WIDTH = 256;
const HEIGHT = 64;

/** Text that always faces the camera, drawn on a small canvas. */
export function Label({ text, color, y }: { text: string; color: string; y: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext("2d")!;
    context.font = "600 34px ui-monospace, Consolas, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = color;
    context.fillText(text.toUpperCase(), WIDTH / 2, HEIGHT / 2);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, [text, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  const ref = useFixedSize<THREE.Sprite>(0.12, 0.03);

  return (
    <sprite ref={ref} position={[0, y, 0]}>
      <spriteMaterial map={texture} transparent depthWrite={false} sizeAttenuation={false} />
    </sprite>
  );
}
