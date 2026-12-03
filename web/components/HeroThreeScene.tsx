'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function HeroThreeScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f8fafc');
    scene.fog = new THREE.Fog('#f8fafc', 22, 65);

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

    // Flat ground-level Radar FOV arcs radiating forward from Ego
    const radarGroup = new THREE.Group();
    radarGroup.position.set(0, 0.03, 3.2);
    [5, 9, 13, 17].forEach((radius, idx) => {
      const arcGeo = new THREE.RingGeometry(radius - 0.12, radius, 48, 1, Math.PI * 0.28, Math.PI * 0.44);
      arcGeo.rotateX(-Math.PI / 2);
      const arcMat = new THREE.MeshBasicMaterial({
        color: '#0284c7',
        transparent: true,
        opacity: 0.45 - idx * 0.08,
        side: THREE.DoubleSide,
      });
      radarGroup.add(new THREE.Mesh(arcGeo, arcMat));
    });
    scene.add(radarGroup);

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

    loader.load('/models/ego-car.glb', (gltf) => {
      const model = gltf.scene;
      fitModel(model, 4.4);
      egoGroup.add(model);
    });

    let boxHelper: THREE.BoxHelper | null = null;
    loader.load('/models/lead-car.glb', (gltf) => {
      const model = gltf.scene;
      model.rotation.y = Math.PI;
      fitModel(model, 4.3);
      targetGroup.add(model);
      boxHelper = new THREE.BoxHelper(model, '#0284c7');
      scene.add(boxHelper);
    });

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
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

  return <div ref={containerRef} className="h-full w-full" />;
}
