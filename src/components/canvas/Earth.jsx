import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Preload, useGLTF } from "@react-three/drei";

import CanvasLoader from "../Loader";
import CanvasBoundary from "./CanvasBoundary";

const Earth = ({ isMobile }) => {
  const earth = useGLTF("./planet/scene.gltf");

  return (
    <primitive object={earth.scene} scale={isMobile ? 2.0 : 2.5} position-y={0} rotation-y={0} />
  );
};

const EarthCanvas = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const tabletQuery = window.matchMedia("(min-width: 769px) and (max-width: 1024px)");

    setIsMobile(mobileQuery.matches);
    setIsTablet(tabletQuery.matches);

    const handleMobileChange = (event) => setIsMobile(event.matches);
    const handleTabletChange = (event) => setIsTablet(event.matches);

    mobileQuery.addEventListener("change", handleMobileChange);
    tabletQuery.addEventListener("change", handleTabletChange);

    return () => {
      mobileQuery.removeEventListener("change", handleMobileChange);
      tabletQuery.removeEventListener("change", handleTabletChange);
    };
  }, []);

  return (
    <CanvasBoundary>
      <Canvas
        className="w-full h-full"
        shadows
        frameloop='demand'
        dpr={isMobile ? [1, 1.5] : [1, 1.5]}
        gl={{ preserveDrawingBuffer: false, premultipliedAlpha: false }}
        camera={{
          fov: isMobile ? 55 : isTablet ? 48 : 45,
          near: 0.1,
          far: 200,
          position: isMobile ? [-2, 2, 5] : isTablet ? [-3, 3, 5] : [-4, 3, 6],
        }}
      >
        <Suspense fallback={<CanvasLoader />}>
          <OrbitControls
            autoRotate
            enableZoom={isMobile ? true : false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 2}
          />
          <Earth isMobile={isMobile} />

          <Preload all />
        </Suspense>
      </Canvas>
    </CanvasBoundary>
  );
};

export default EarthCanvas;
