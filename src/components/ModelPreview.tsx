import { useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { MeshData } from "../tactile/solid";

export default function ModelPreview({
  mesh,
  height = 280,
  compact = false,
  autoFocus = false,
}: {
  mesh: MeshData;
  height?: number;
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const instructions = useId();
  const [error, setError] = useState(false);
  useEffect(() => {
    let renderer: THREE.WebGLRenderer | undefined;
    let observer: ResizeObserver | undefined;
    let geometry: THREE.BufferGeometry | undefined;
    let material: THREE.MeshStandardMaterial | undefined;
    let controls: OrbitControls | undefined;
    let removeKeyboard: (() => void) | undefined;
    const container = host.current!;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      const canvas = renderer.domElement;
      canvas.tabIndex = 0;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "Interactive raised graph model");
      canvas.setAttribute("aria-describedby", instructions);
      container.appendChild(canvas);
      if (autoFocus) canvas.focus({ preventScroll: true });
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#f7f7f2");
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 2000);
      camera.up.set(0, 0, 1);
      camera.position.set(-65, -146, 225);
      controls = new OrbitControls(camera, canvas);
      controls.target.set(75, 60, 2);
      controls.enablePan = false;
      controls.enableDamping = false;
      controls.minDistance = 100;
      controls.maxDistance = 600;
      controls.minPolarAngle = 0.01;
      controls.maxPolarAngle = Math.PI - 0.01;
      controls.keyRotateSpeed = 8;
      controls.update();
      controls.saveState();
      controls.listenToKeyEvents(canvas);
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(mesh.positions, 3),
      );
      geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
      geometry.computeVertexNormals();
      material = new THREE.MeshStandardMaterial({
        color: "#006653",
        roughness: 0.7,
        side: THREE.DoubleSide,
      });
      scene.add(new THREE.Mesh(geometry, material));
      scene.add(new THREE.AmbientLight(0xffffff, 2));
      const light = new THREE.DirectionalLight(0xffffff, 3);
      light.position.set(30, 100, 200);
      scene.add(light);
      const render = () => renderer!.render(scene, camera);
      controls.addEventListener("change", render);
      const keyboard = (event: KeyboardEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Home") {
          event.preventDefault();
          controls!.reset();
        }
        if (["+", "=", "-", "_"].includes(event.key)) {
          event.preventDefault();
          const offset = camera.position.clone().sub(controls!.target);
          const distance = THREE.MathUtils.clamp(
            offset.length() *
              (["-", "_"].includes(event.key) ? 1.15 : 1 / 1.15),
            100,
            600,
          );
          camera.position
            .copy(controls!.target)
            .add(offset.setLength(distance));
          controls!.update();
        }
      };
      canvas.addEventListener("keydown", keyboard);
      removeKeyboard = () => canvas.removeEventListener("keydown", keyboard);
      observer = new ResizeObserver(([entry]) => {
        const width = entry.contentRect.width;
        if (!width) return;
        renderer!.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        render();
      });
      observer.observe(container);
    } catch {
      queueMicrotask(() => setError(true));
    }
    return () => {
      removeKeyboard?.();
      controls?.dispose();
      observer?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
    };
  }, [mesh, instructions, height, autoFocus]);
  return (
    <div className="model-preview">
      {error ? (
        <p role="status">
          3D preview is unavailable. Use the coordinate key, SVG or STL
          download.
        </p>
      ) : (
        <>
          <p id={instructions} className={compact ? "accessible" : undefined}>
            Drag to turn the model in any direction. Scroll to zoom. On touch
            screens, drag with one finger and pinch with two. Keyboard users can
            focus the model and use Shift + arrow keys to turn, + or − to zoom,
            and Home to restore the view.
          </p>
          <div ref={host} />
        </>
      )}
    </div>
  );
}
