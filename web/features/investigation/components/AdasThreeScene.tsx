'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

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
    scene.background = new THREE.Color('#f8fafc');
    scene.fog = new THREE.Fog('#f8fafc', 30, 90);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
    camera.position.set(0, 7.5, 17);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cursor = 'grab';
    const onDown = () => {
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onUp = () => {
      renderer.domElement.style.cursor = 'grab';
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 40;
    controls.target.set(0, 0.5, -2);

    // Lighting
    scene.add(new THREE.AmbientLight('#ffffff', 1.2));
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.8);
    dirLight.position.set(8, 16, 10);
    scene.add(dirLight);

    // Ground grid
    const grid = new THREE.GridHelper(80, 40, '#cbd5e1', '#e2e8f0');
    scene.add(grid);

    // Lane lines (primary blue)
    const laneMat = new THREE.LineBasicMaterial({ color: '#0284c7' });
    [-3.6, 3.6].forEach((x) => {
      const pts = [new THREE.Vector3(x, 0.02, 20), new THREE.Vector3(x, 0.02, -55)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.Line(geo, laneMat));
    });

    // Ego vehicle (loads /models/ego-car.glb with box fallback)
    const egoGroup = new THREE.Group();
    const egoFallback = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.75, 4.4),
      new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.6, roughness: 0.3 }),
    );
    egoFallback.position.y = 0.55;
    egoGroup.add(egoFallback);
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

    // Tracked Lead Vehicle + 3D Bounding Box (loads /models/lead-car.glb)
    const targetGroup = new THREE.Group();
    const targetFallback = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.75, 4.2),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.25 }),
    );
    targetFallback.position.y = 0.55;
    const bbox = new THREE.BoxHelper(targetFallback, '#22c55e');
    targetGroup.add(targetFallback, bbox);
    scene.add(targetGroup);

    const loader = new GLTFLoader();
    const fitModel = (model: THREE.Object3D, targetLen = 4.4) => {
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = targetLen / maxDim;
      model.scale.setScalar(scale);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      model.position.set(-center.x, -scaledBox.min.y, -center.z);
    };

    let targetBoxHelper: THREE.BoxHelper | null = null;

    loader.load('/models/ego-car.glb', (gltf) => {
      const model = gltf.scene;
      model.rotation.y = 0;
      fitModel(model, 4.4);
      egoGroup.remove(egoFallback);
      egoGroup.add(model);
    });

    loader.load('/models/lead-car.glb', (gltf) => {
      const model = gltf.scene;
      model.rotation.y = Math.PI;
      fitModel(model, 4.3);
      targetGroup.remove(targetFallback, bbox);
      targetGroup.add(model);
      targetBoxHelper = new THREE.BoxHelper(model, '#0284c7');
      scene.add(targetBoxHelper);
    });

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = timeRef.current;
      const dist = 24 + Math.cos(t * 0.6) * 5;
      const latX = -1.6 + Math.sin(t * 0.4) * 2.2;
      targetGroup.position.set(latX, 0, 8 - dist * 0.75);
      if (targetBoxHelper) {
        targetBoxHelper.update();
      }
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
        className="h-[300px] w-full cursor-pointer overflow-hidden rounded-lg border bg-slate-50"
      />
      <div className="pointer-events-none absolute bottom-2 left-3 rounded border bg-card/85 px-2 py-0.5 font-mono text-[10px] text-muted-foreground backdrop-blur-sm">
        3D ADAS SENSOR SCENE • Drag to orbit • Scroll to zoom
      </div>
    </div>
  );
}
