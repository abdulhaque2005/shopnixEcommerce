"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Html,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export type CameraPreset = "front" | "side" | "back" | "reset";

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  front: [0, 0.15, 3.2],
  side: [3.2, 0.15, 0],
  back: [0, 0.15, -3.2],
  reset: [0, 0.15, 3.2],
};

class ViewerErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("3D model viewer error:", error);
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function disposeObjectResources(root: THREE.Object3D) {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of materials) {
        if (!mat) continue;
        for (const value of Object.values(mat)) {
          if (value && typeof value === "object" && "dispose" in value) {
            (value as { dispose: () => void }).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

function GarmentModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    return () => {
      disposeObjectResources(clonedScene);
      useGLTF.clear(url);
    };
  }, [clonedScene, url]);

  return (
    <Center>
      <primitive object={clonedScene} />
    </Center>
  );
}

function CameraRig({
  preset,
  presetTrigger,
  zoomDelta,
  zoomTrigger,
  controlsRef,
}: {
  preset: CameraPreset;
  presetTrigger: number;
  zoomDelta: number;
  zoomTrigger: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const targetPosRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (presetTrigger === 0) return;
    const coords = PRESET_POSITIONS[preset];
    targetPosRef.current = new THREE.Vector3(...coords);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [preset, presetTrigger, controlsRef]);

  useEffect(() => {
    if (zoomTrigger === 0 || !controlsRef.current) return;
    const controls = controlsRef.current;
    const direction = new THREE.Vector3()
      .subVectors(camera.position, controls.target)
      .normalize();
    const distance = camera.position.distanceTo(controls.target);
    const nextDistance = THREE.MathUtils.clamp(distance + zoomDelta, 1.4, 6.0);
    targetPosRef.current = controls.target
      .clone()
      .add(direction.multiplyScalar(nextDistance));
  }, [zoomDelta, zoomTrigger, camera, controlsRef]);

  useFrame((_, delta) => {
    if (!targetPosRef.current) return;
    const alpha = Math.min(1, delta * 8);
    camera.position.lerp(targetPosRef.current, alpha);
    controlsRef.current?.update();
    if (camera.position.distanceTo(targetPosRef.current) < 0.02) {
      camera.position.copy(targetPosRef.current);
      targetPosRef.current = null;
      controlsRef.current?.update();
    }
  });

  return null;
}

function LoaderOverlay() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#E5E2DC] bg-white/95 px-5 py-3 shadow-sm backdrop-blur-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B1726]/20 border-t-[#3B1726]" />
        <span className="whitespace-nowrap text-xs font-medium text-[#3B1726]">
          Loading 3D model...
        </span>
      </div>
    </Html>
  );
}

export default function Product3DViewer({
  modelUrl,
  productTitle,
  onModelError,
}: {
  modelUrl: string;
  productTitle: string;
  onModelError: () => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset>("front");
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [zoomDelta, setZoomDelta] = useState(0);
  const [zoomTrigger, setZoomTrigger] = useState(0);
  const [cameraDistance, setCameraDistance] = useState(3.2);
  const [autoRotate, setAutoRotate] = useState(false);
  const [studioTheme, setStudioTheme] = useState<"light" | "dark">("light");

  const selectPreset = useCallback((preset: CameraPreset) => {
    setAutoRotate(false);
    setCameraDistance(3.2);
    setActivePreset(preset);
    setPresetTrigger((n) => n + 1);
  }, []);

  const triggerZoom = useCallback((delta: number) => {
    const nextDistance = THREE.MathUtils.clamp(cameraDistance + delta, 1.4, 6);
    setZoomDelta(nextDistance - cameraDistance);
    setCameraDistance(nextDistance);
    setZoomTrigger((n) => n + 1);
  }, [cameraDistance]);

  return (
    <div
      className="relative flex min-h-[320px] w-full flex-1 flex-col overflow-hidden rounded-[1.75rem] bg-[#F5F4F0] sm:min-h-[360px] lg:min-h-[400px]"
      aria-label={`Interactive 3D viewer for ${productTitle}`}
    >
      {/* Top studio hanger cord cue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 z-10 h-10 w-px -translate-x-1/2 bg-[#C8C3BA]"
      />

      {/* Top-left 3D badge */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#3B1726] shadow-xs backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-[#EC4899]" />
        Interactive 3D · Drag to rotate
      </div>

      {/* Top-right interactive zoom & studio theme controls */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            setStudioTheme((prev) => (prev === "light" ? "dark" : "light"))
          }
          aria-pressed={studioTheme === "dark"}
          aria-label="Toggle studio lighting"
          className="rounded-full border border-[#E5E2DC] bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#1C1917] shadow-xs backdrop-blur-sm transition hover:bg-white"
        >
          {studioTheme === "light" ? "Studio Light" : "Dark Stage"}
        </button>
        <div className="flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-white/90 p-1 shadow-xs backdrop-blur-sm">
          <button
            type="button"
            onClick={() => triggerZoom(-0.55)}
            disabled={cameraDistance <= 1.4}
            aria-label="Zoom in"
            className="grid h-7 w-7 place-items-center rounded-full text-sm font-semibold text-[#3B1726] transition hover:bg-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => triggerZoom(0.55)}
            disabled={cameraDistance >= 6}
            aria-label="Zoom out"
            className="grid h-7 w-7 place-items-center rounded-full text-sm font-semibold text-[#3B1726] transition hover:bg-[#F5F4F0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>
        </div>
      </div>

      <ViewerErrorBoundary onError={onModelError}>
        <div className="h-full w-full flex-1 cursor-grab active:cursor-grabbing">
          <Canvas
            dpr={[1, 2]}
            shadows
            camera={{ position: PRESET_POSITIONS.front, fov: 38, near: 0.1, far: 100 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <color
              attach="background"
              args={[studioTheme === "light" ? "#F5F4F0" : "#1C1917"]}
            />
            <ambientLight intensity={studioTheme === "light" ? 0.75 : 0.55} />
            <directionalLight
              position={[3, 5, 4]}
              intensity={studioTheme === "light" ? 1.2 : 1.5}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-3, 3, -3]} intensity={0.45} />

            <Suspense fallback={<LoaderOverlay />}>
              <GarmentModel url={modelUrl} />
              <ContactShadows
                position={[0, -1.15, 0]}
                opacity={studioTheme === "light" ? 0.32 : 0.6}
                scale={4.5}
                blur={2.4}
                far={2.5}
              />
            </Suspense>

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enablePan={false}
              enableDamping
              dampingFactor={0.07}
              autoRotate={autoRotate}
              autoRotateSpeed={1.8}
              minDistance={1.4}
              maxDistance={6.0}
              minPolarAngle={Math.PI * 0.2}
              maxPolarAngle={Math.PI * 0.8}
            />
            <CameraRig
              preset={activePreset}
              presetTrigger={presetTrigger}
              zoomDelta={zoomDelta}
              zoomTrigger={zoomTrigger}
              controlsRef={controlsRef}
            />
          </Canvas>
        </div>
      </ViewerErrorBoundary>

      {/* Bottom camera angle presets + Auto-Rotate */}
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#E5E2DC] bg-white/95 p-1 shadow-sm backdrop-blur-sm">
        {(["front", "side", "back"] as const).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => selectPreset(preset)}
            aria-pressed={activePreset === preset && !autoRotate}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${activePreset === preset && !autoRotate
                ? "bg-[#1C1917] text-white"
                : "text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#1C1917]"
              }`}
          >
            {preset}
          </button>
        ))}
        <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[#E5E2DC]" />
        <button
          type="button"
          aria-pressed={autoRotate}
          onClick={() => setAutoRotate((prev) => !prev)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${autoRotate
              ? "bg-[#EC4899] text-white"
              : "text-[#57534E] hover:bg-[#F5F4F0] hover:text-[#1C1917]"
            }`}
        >
          {autoRotate ? "Spinning" : "360° Spin"}
        </button>
        <button
          type="button"
          onClick={() => selectPreset("reset")}
          aria-label="Reset 3D view"
          className="rounded-full px-3 py-1.5 text-xs font-medium text-[#57534E] transition hover:bg-[#F5F4F0] hover:text-[#1C1917]"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
