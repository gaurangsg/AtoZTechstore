import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RotateCcw, RotateCw } from 'lucide-react';

function roundedPlate(width, height, radius) {
  const shape = new THREE.Shape();
  const left = -width / 2;
  const right = width / 2;
  const bottom = -height / 2;
  const top = height / 2;

  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  return shape;
}

export default function ProductStudio3D({ image }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);

  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    let texture;
    let animationFrame = 0;
    let resizeObserver;
    let disposed = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#fff');
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.set(3.5, 3.1, 4.5);
      camera.lookAt(0, 0.05, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xe7ebed, 2.1));

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(3.5, 6, 4);
      keyLight.castShadow = true;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 1.15);
      fillLight.position.set(-4, 3, -2);
      scene.add(fillLight);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.92 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.13;
      floor.receiveShadow = true;
      scene.add(floor);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.05, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 3.7;
      controls.maxDistance = 7.5;
      controls.minPolarAngle = 0.45;
      controls.maxPolarAngle = 1.42;
      controls.autoRotate = autoRotateRef.current && !prefersReducedMotion;
      controls.autoRotateSpeed = 0.32;

      const resize = () => {
        const { width, height } = mount.getBoundingClientRect();
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(mount);
      resize();

      const addTexturedProduct = loadedTexture => {
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const product = new THREE.Group();
        const baseGeometry = new THREE.ExtrudeGeometry(roundedPlate(2.2, 2.2, 0.28), {
          depth: 0.08,
          bevelEnabled: true,
          bevelSegments: 3,
          bevelSize: 0.035,
          bevelThickness: 0.025,
          curveSegments: 12
        });
        const base = new THREE.Mesh(baseGeometry, new THREE.MeshStandardMaterial({
          color: 0x24282b,
          roughness: 0.72,
          metalness: 0.08
        }));
        base.rotation.x = -Math.PI / 2;
        base.position.y = -0.035;
        base.castShadow = true;
        base.receiveShadow = true;
        product.add(base);

        const photo = new THREE.Mesh(
          new THREE.PlaneGeometry(2.75, 2.75),
          new THREE.MeshBasicMaterial({ map: loadedTexture })
        );
        photo.rotation.x = -Math.PI / 2;
        photo.position.y = 0.17;
        product.add(photo);
        scene.add(product);
        sceneRef.current = { camera, controls, renderer, scene, product };
      };

      texture = new THREE.TextureLoader().load(
        image,
        loadedTexture => {
          if (disposed) {
            loadedTexture.dispose();
            return;
          }
          addTexturedProduct(loadedTexture);
        },
        undefined,
        error => {
          if (disposed) return;
          console.error('Unable to load the supplied product photo for the 3D view.', error);
          setUnavailable(true);
        }
      );

      const animate = () => {
        animationFrame = window.requestAnimationFrame(animate);
        controls.autoRotate = autoRotateRef.current && !prefersReducedMotion;
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        controls.dispose();
        scene.traverse(object => {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
          else object.material?.dispose();
        });
        texture?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        sceneRef.current = null;
      };
    } catch (error) {
      console.error('Unable to initialize the photo-based 3D product view.', error);
      setUnavailable(true);
      resizeObserver?.disconnect();
      texture?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
      return undefined;
    }
  }, [image]);

  const resetView = () => {
    const instance = sceneRef.current;
    if (!instance) return;
    instance.controls.reset();
    instance.camera.position.set(3.5, 3.1, 4.5);
    instance.controls.target.set(0, 0.05, 0);
  };

  return (
    <div className={`product-studio${unavailable ? ' is-unavailable' : ''}`}>
      <div
        ref={mountRef}
        className="product-studio-canvas"
        role="img"
        aria-label="Approximate interactive 3D reconstruction based on the supplied EMS mat photo. Drag to rotate and use the scroll wheel to zoom."
      />
      {unavailable && (
        <div className="studio-fallback">
          <span>Interactive 3D is unavailable in this browser.</span>
          <span>Use the product photos for the original item appearance.</span>
        </div>
      )}
      <div className="studio-toolbar" aria-label="3D viewer controls">
        <button
          type="button"
          className={autoRotate ? 'is-active' : ''}
          aria-pressed={autoRotate}
          onClick={() => setAutoRotate(value => !value)}
        >
          <RotateCw size={17} aria-hidden="true" />
          <span>{autoRotate ? 'Pause rotation' : 'Auto rotate'}</span>
        </button>
        <button type="button" onClick={resetView}>
          <RotateCcw size={17} aria-hidden="true" />
          <span>Reset view</span>
        </button>
        <span className="studio-drag-hint">Approximate 3D photo view</span>
      </div>
    </div>
  );
}
