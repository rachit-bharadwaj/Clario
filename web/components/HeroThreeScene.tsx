'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function HeroThreeScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');
    scene.fog = new THREE.Fog('#ffffff', 22, 65);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(10, 6.5, 13);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;
    controls.enableZoom = false;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.set(0, 0.6, 0);

    scene.add(new THREE.AmbientLight('#ffffff', 1.3));
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.8);
    dirLight.position.set(8, 14, 10);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(60, 30, '#cbd5e1', '#e2e8f0');
    scene.add(grid);

    const laneMat = new THREE.LineBasicMaterial({ color: '#0284c7' });
    [-3.4, 3.4].forEach((x) => {
      const pts = [new THREE.Vector3(x, 0.02, 18), new THREE.Vector3(x, 0.02, -32)];
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), laneMat));
    });

    const egoGroup = new THREE.Group();
    egoGroup.position.set(0, 0, 5);
    scene.add(egoGroup);



    // Multiple staggered ground-level radar scan waves
    const scanWaves = [0, 0.33, 0.66].map((offset) => {
      const mat = new THREE.MeshBasicMaterial({
        color: '#0284c7',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.99, 1.015, 64), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.03, 5);
      scene.add(mesh);
      return { mesh, mat, offset };
    });

    const targetGroup = new THREE.Group();
    targetGroup.position.set(-1.4, 0, -6);
    scene.add(targetGroup);

    const loader = new GLTFLoader();
    const fitModel = (model: THREE.Object3D, targetLen = 4.4) => {
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      model.scale.setScalar(targetLen / maxDim);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      model.position.set(-center.x, -scaledBox.min.y, -center.z);
    };

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= 2) setIsLoaded(true);
    };

    loader.load('/models/ego-car.glb', (gltf) => {
      const model = gltf.scene;
      fitModel(model, 4.4);
      egoGroup.add(model);
      markLoaded();
    });

    let boxHelper: THREE.BoxHelper | null = null;
    loader.load('/models/lead-car.glb', (gltf) => {
      const model = gltf.scene;
      model.rotation.y = Math.PI;
      fitModel(model, 4.3);
      targetGroup.add(model);
      boxHelper = new THREE.BoxHelper(model, '#0284c7');
      scene.add(boxHelper);
      markLoaded();
    });

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      scanWaves.forEach(({ mesh, mat, offset }) => {
        const pulse = (t * 0.55 + offset) % 1;
        mesh.scale.setScalar(1 + pulse * 14);
        mat.opacity = (1 - pulse) * 0.42;
      });
      targetGroup.position.x = -1.2 + Math.sin(t * 0.7) * 1.8;
      targetGroup.position.z = -6 + Math.cos(t * 0.9) * 2.5;
      grid.position.z = (t * 6) % 2;
      if (boxHelper) boxHelper.update();
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      {!isLoaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-xs">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute h-full w-full animate-ping rounded-full border-2 border-primary/40" />
            <span className="absolute h-10 w-10 animate-pulse rounded-full border border-primary/60" />
            <span className="h-3 w-3 rounded-full bg-primary" />
          </div>
        </div>
      )}
    </div>
  );
}
