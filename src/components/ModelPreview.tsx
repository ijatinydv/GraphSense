import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { MeshData } from "../tactile/solid";
export default function ModelPreview({ mesh }: { mesh: MeshData }) {
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef<(action: string) => void>(() => {});
  const [error, setError] = useState(false);
  useEffect(() => {
    let renderer: THREE.WebGLRenderer | undefined;
    let observer: ResizeObserver | undefined;
    let geometry: THREE.BufferGeometry | undefined;
    let material: THREE.MeshStandardMaterial | undefined;
    const container = host.current!;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      container.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#f7f7f2");
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 2000);
      const target = new THREE.Vector3(75, 60, 0);
      let angle = -0.6,
        distance = 250;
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
      function render() {
        camera.up.set(0, 0, 1);
        camera.position.set(
          target.x + Math.sin(angle) * distance,
          target.y - Math.cos(angle) * distance,
          distance * 0.9,
        );
        camera.lookAt(target);
        renderer!.render(scene, camera);
      }
      controls.current = (action) => {
        if (action === "left") angle -= 0.2;
        if (action === "right") angle += 0.2;
        if (action === "in") distance = Math.max(100, distance - 25);
        if (action === "out") distance = Math.min(600, distance + 25);
        if (action === "reset") {
          angle = -0.6;
          distance = 250;
        }
        render();
      };
      observer = new ResizeObserver(([entry]) => {
        const width = entry.contentRect.width;
        renderer!.setSize(width, 280);
        camera.aspect = width / 280;
        camera.updateProjectionMatrix();
        render();
      });
      observer.observe(container);
    } catch {
      queueMicrotask(() => setError(true));
    }
    return () => {
      controls.current = () => {};
      observer?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
    };
  }, [mesh]);
  return (
    <div className="model-preview">
      {error ? (
        <p role="status">
          3D preview is unavailable. Use the coordinate key, SVG or STL
          download.
        </p>
      ) : (
        <>
          <div
            ref={host}
            role="img"
            aria-label="Raised graph model. Coordinates are listed in the key."
          />
          <div className="row">
            {[
              ["left", "Rotate left"],
              ["right", "Rotate right"],
              ["in", "Zoom in"],
              ["out", "Zoom out"],
              ["reset", "Reset view"],
            ].map(([action, label]) => (
              <button key={action} onClick={() => controls.current(action)}>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
