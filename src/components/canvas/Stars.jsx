import { useState, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";
import CanvasBoundary from "./CanvasBoundary";

const Stars = (props) => {
  const ref = useRef();
  const isLowPower =
    typeof navigator !== "undefined" &&
    typeof navigator.deviceMemory === "number" &&
    navigator.deviceMemory <= 4;
  // Each star is an (x, y, z) triple, so the buffer length must be a multiple
  // of 3. 5000/2500 left a partial triple whose NaN made three.js log
  // "computeBoundingSphere(): Computed radius is NaN" on every page.
  const [sphere] = useState(() =>
    isLowPower
      ? random.inSphere(new Float32Array(2502), { radius: 1.2 })
      : random.inSphere(new Float32Array(5001), { radius: 1.2 })
  );

  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 10;
    ref.current.rotation.y -= delta / 15;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled {...props}>
        <PointMaterial
          transparent
          color='#f272c8'
          size={0.002}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const StarsCanvas = ({ fixed = false }) => {
  return (
    <div
      className={`w-full h-full inset-0 z-[-1] ${
        fixed ? "fixed pointer-events-none" : "absolute"
      }`}
      aria-hidden="true"
      style={{ width: "100%", height: "100%" }}
    >
      <CanvasBoundary>
        <Canvas
          className="w-full h-full"
          camera={{ position: [0, 0, 1] }}
          dpr={[1, 1.5]}
          frameloop="always"
          gl={{ antialias: false, powerPreference: "low-power", alpha: true }}
        >
          <Suspense fallback={null}>
            <Stars />
          </Suspense>

          <Preload all />
        </Canvas>
      </CanvasBoundary>
    </div>
  );
};

export default StarsCanvas;
