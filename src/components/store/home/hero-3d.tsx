"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Hero3DProps {
  /** 1 places the set on the right (LTR), -1 on the left (RTL). */
  side: 1 | -1;
}

/** Procedural splatter texture matching the Gypsuma hand-splatter finish. */
function makeSplatterTexture(
  base: string,
  fleck: string,
  count: number,
  fleckWidth: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = fleck;
  ctx.fillStyle = fleck;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    if (Math.random() < 0.55) {
      ctx.beginPath();
      ctx.arc(sx, sy, Math.random() * 2.4 + 0.5, 0, 7);
      ctx.fill();
    } else {
      ctx.lineWidth = Math.random() * fleckWidth + 0.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      let px = sx;
      let py = sy;
      const segs = 2 + ((Math.random() * 3) | 0);
      for (let s = 0; s < segs; s++) {
        const nx = px + (Math.random() - 0.5) * 60;
        const ny = py + (Math.random() - 0.5) * 60;
        ctx.quadraticCurveTo(
          px + (Math.random() - 0.5) * 30,
          py + (Math.random() - 0.5) * 30,
          nx,
          ny,
        );
        px = nx;
        py = ny;
      }
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function roundedRect(
  shape: THREE.Shape,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
}

/**
 * Interactive Three.js vase set. The parent decides whether WebGL is
 * available (see `useWebGLSupport`); the try/catch below is only a last
 * line of defence so a late context failure can't crash the page.
 */
export function Hero3D({ side }: Hero3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef(side);
  const applyLayoutRef = useRef<() => void>(() => {});

  useEffect(() => {
    sideRef.current = side;
    applyLayoutRef.current();
  }, [side]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || window.innerWidth;
    const height = el.clientHeight || 640;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      console.warn("Hero3D: WebGL renderer unavailable, skipping 3D scene.", err);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);

    scene.add(new THREE.HemisphereLight(0xfff6ea, 0xcbb094, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.05);
    key.position.set(4, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe5c98e, 0.55);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const matBlack = new THREE.MeshStandardMaterial({
      map: makeSplatterTexture("#242e52", "#f5f0e5", 120, 2),
      roughness: 0.24,
      metalness: 0.08,
    });
    const matCream = new THREE.MeshStandardMaterial({
      map: makeSplatterTexture("#f0e9db", "#bd9440", 90, 1.6),
      roughness: 0.55,
      metalness: 0.02,
    });
    const matBlush = new THREE.MeshStandardMaterial({
      map: makeSplatterTexture("#e5c98e", "#f5f0e5", 80, 1.8),
      roughness: 0.5,
      metalness: 0.02,
    });
    const matTerra = new THREE.MeshStandardMaterial({
      map: makeSplatterTexture("#d5ad58", "#f0e9db", 110, 1.8),
      roughness: 0.6,
      metalness: 0.02,
    });

    const group = new THREE.Group();
    scene.add(group);

    // oval tray
    const trayShape = new THREE.Shape();
    roundedRect(trayShape, -2.3, -1.05, 4.6, 2.1, 1.0);
    const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 48,
    });
    const tray = new THREE.Mesh(trayGeo, matTerra);
    tray.rotation.x = -Math.PI / 2;
    tray.castShadow = true;
    tray.receiveShadow = true;
    group.add(tray);

    // donut vase (black)
    const donut = new THREE.Group();
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.4, 40, 80),
      matBlack,
    );
    torus.scale.z = 0.7;
    donut.add(torus);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.37, 0.5, 40, 1, true),
      matBlack,
    );
    neck.position.y = 1.05;
    donut.add(neck);
    const innerHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.46, 32),
      new THREE.MeshBasicMaterial({ color: 0x0c0b0d }),
    );
    innerHole.position.y = 1.04;
    donut.add(innerHole);
    const donutBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.16, 0.44),
      matBlack,
    );
    donutBase.position.y = -1.1;
    donut.add(donutBase);
    donut.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.castShadow = true;
    });
    donut.position.set(-1.05, 1.46, 0.05);
    donut.scale.setScalar(0.92);
    group.add(donut);

    // ribbed vase (cream)
    const profile = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.5, 0.1),
      new THREE.Vector2(0.55, 0.5),
      new THREE.Vector2(0.45, 0.88),
      new THREE.Vector2(0.25, 1.05),
      new THREE.Vector2(0.23, 1.22),
      new THREE.Vector2(0.3, 1.28),
    ];
    const lathe = new THREE.LatheGeometry(profile, 110);
    const positions = lathe.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const y = positions.getY(i);
      const r = Math.hypot(x, z);
      if (r > 0.05 && y < 1.0) {
        const angle = Math.atan2(z, x);
        const k = 1 + 0.035 * Math.sin(angle * 24);
        positions.setX(i, x * k);
        positions.setZ(i, z * k);
      }
    }
    lathe.computeVertexNormals();
    const ribbed = new THREE.Mesh(lathe, matCream);
    ribbed.castShadow = true;
    ribbed.position.set(0.95, 0.22, -0.35);
    group.add(ribbed);

    // bubble vase (blush)
    const bubble = new THREE.Group();
    const addSphere = (radius: number, y: number) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 40, 28),
        matBlush,
      );
      mesh.scale.y = 0.62;
      mesh.position.y = y;
      mesh.castShadow = true;
      bubble.add(mesh);
    };
    addSphere(0.46, 0.26);
    addSphere(0.38, 0.6);
    addSphere(0.3, 0.88);
    const bubbleNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.17, 0.26, 32),
      matBlush,
    );
    bubbleNeck.position.y = 1.1;
    bubbleNeck.castShadow = true;
    bubble.add(bubbleNeck);
    bubble.position.set(0.25, 0.2, 0.78);
    bubble.scale.setScalar(0.95);
    group.add(bubble);

    // ground shadow catcher
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.ShadowMaterial({ opacity: 0.16 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // dust particles
    const particleCount = 70;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 1] = Math.random() * 5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3),
    );
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        color: 0xc9b49a,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    scene.add(particles);

    // interaction + layout state
    let spin = 0.45;
    let userSpin = 0;
    let tiltTarget = 0;
    let tilt = 0;
    let dragging = false;
    let lastX = 0;
    let lastInteract = 0;
    let lookX = 0;

    const applyLayout = () => {
      const w = el.clientWidth || 1200;
      if (w < 860) {
        group.position.set(0, -1.35, -1.2);
        group.scale.setScalar(0.78);
        camera.position.set(0, 2.15, 10.5);
        lookX = 0;
      } else {
        group.position.set(sideRef.current * 1.7, -0.5, 0);
        group.scale.setScalar(1.0);
        camera.position.set(0, 2.15, 8.4);
        lookX = sideRef.current * 0.9;
      }
    };
    applyLayoutRef.current = applyLayout;
    applyLayout();

    const onPointerDown = (ev: PointerEvent) => {
      dragging = true;
      lastX = ev.clientX;
      lastInteract = performance.now();
      renderer.domElement.style.cursor = "grabbing";
    };
    const onPointerMove = (ev: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      tiltTarget = ((ev.clientY - rect.top) / rect.height - 0.5) * 0.22;
      if (dragging) {
        userSpin += (ev.clientX - lastX) * 0.006;
        lastX = ev.clientX;
        lastInteract = performance.now();
      }
    };
    const onPointerUp = () => {
      dragging = false;
      renderer.domElement.style.cursor = "grab";
    };
    const onResize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      applyLayout();
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const time = clock.getElapsedTime();
      if (!dragging && performance.now() - lastInteract > 1800) spin += 0.0028;
      group.rotation.y = spin + userSpin;
      tilt += (tiltTarget - tilt) * 0.05;
      camera.position.y = 2.15 + tilt * 2.2;
      camera.lookAt(lookX, 0.65, 0);
      donut.position.y = 1.46 + Math.sin(time * 1.1) * 0.035;
      bubble.position.y = 0.2 + Math.sin(time * 1.3 + 1.5) * 0.03;
      ribbed.position.y = 0.22 + Math.sin(time * 0.9 + 3) * 0.025;
      const pp = particles.geometry.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        let y = pp.getY(i) + 0.0035;
        if (y > 5.2) y = 0;
        pp.setY(i, y);
      }
      pp.needsUpdate = true;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      applyLayoutRef.current = () => {};
      renderer.domElement.remove();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0" />;
}
