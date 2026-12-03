'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface AdasThreeSceneProps {
  currentTime: number;
}

export function AdasThreeScene({ currentTime }: AdasThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 680;
    const height = 300;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050814');
    scene.fog = new THREE.Fog('#050814', 25, 85);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
    camera.position.set(0, 7.5, 17);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 40;
    controls.target.set(0, 0.5, -2);

    // Lighting
    scene.add(new THREE.AmbientLight('#94a3b8', 0.9));
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.4);
    dirLight.position.set(8, 16, 10);
    scene.add(dirLight);

    // Ground grid
    const grid = new THREE.GridHelper(80, 40, '#1e293b', '#0f172a');
    scene.add(grid);

    // Lane lines
    const laneMat = new THREE.LineBasicMaterial({ color: '#38bdf8' });
    [-3.6, 3.6].forEach((x) => {
      const pts = [new THREE.Vector3(x, 0.02, 20), new THREE.Vector3(x, 0.02, -55)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.Line(geo, laneMat));
    });

    // Ego vehicle
    const egoGroup = new THREE.Group();
    const egoBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.75, 4.4),
      new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.6, roughness: 0.3 }),
    );
    egoBody.position.y = 0.55;
    const egoCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.55, 2.2),
      new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.2 }),
    );
    egoCabin.position.set(0, 1.15, -0.2);
    egoGroup.add(egoBody, egoCabin);
    egoGroup.position.set(0, 0, 8);
    scene.add(egoGroup);

    // Radar FOV cone
    const coneGeo = new THREE.ConeGeometry(11, 28, 32, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: '#0ea5e9',
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      wireframe: false,
    });
    const radarCone = new THREE.Mesh(coneGeo, coneMat);
    radarCone.position.set(0, 0.6, -6);
    scene.add(radarCone);

    // Tracked Lead Vehicle + 3D Bounding Box
    const targetGroup = new THREE.Group();
    const targetBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.75, 4.2),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.25 }),
    );
    targetBody.position.y = 0.55;
    const targetCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.52, 2.1),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.2 }),
    );
    targetCabin.position.set(0, 1.12, 0.1);
    const bbox = new THREE.BoxHelper(targetBody, '#22c55e');
    targetGroup.add(targetBody, targetCabin, bbox);
    scene.add(targetGroup);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = timeRef.current;
      const dist = 24 + Math.cos(t * 0.6) * 5;
      const latX = -1.6 + Math.sin(t * 0.4) * 2.2;
      targetGroup.position.set(latX, 0, 8 - dist * 0.75);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 680;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="h-[300px] w-full cursor-grab overflow-hidden rounded-lg border border-slate-800 bg-slate-950 active:cursor-grabbing"
      />
      <div className="pointer-events-none absolute bottom-2 left-3 rounded bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-slate-300">
        3D ADAS SENSOR SCENE • Drag to orbit • Scroll to zoom
      </div>
    </div>
  );
}
