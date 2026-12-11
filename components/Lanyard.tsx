"use client";

import React, {
  Component,
  useRef,
  useState,
  useMemo,
  useEffect,
  useSyncExternalStore,
  Suspense,
  type ReactNode,
} from "react";
import Image from "next/image";
import * as THREE from "three";
import {
  Canvas,
  extend,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import {
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  CuboidCollider,
  type RapierRigidBody,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import { personalInfo } from "@/data/portfolio";
import { getDevice3DCapability, isWebGLSupported, prefersReducedMotion } from "@/lib/webgl";
import { useTheme, type Theme } from "@/components/ThemeProvider";

// Register custom Three.js objects with React Three Fiber
extend({ MeshLineGeometry, MeshLineMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: React.JSX.IntrinsicElements["bufferGeometry"];
    meshLineMaterial: Record<string, unknown>;
  }
}

/** Helper: Draw Chamfered (angled-corner) Rectangle for Cyber Aesthetic */
function drawChamferedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  chamfer: number
) {
  ctx.beginPath();
  ctx.moveTo(x + chamfer, y);
  ctx.lineTo(x + w - chamfer, y);
  ctx.lineTo(x + w, y + chamfer);
  ctx.lineTo(x + w, y + h - chamfer);
  ctx.lineTo(x + w - chamfer, y + h);
  ctx.lineTo(x + chamfer, y + h);
  ctx.lineTo(x, y + h - chamfer);
  ctx.lineTo(x, y + chamfer);
  ctx.closePath();
}

/** Draw Back Face: Executive Minimalist Cyber ID - ONLY THE NAME */
function drawBackCanvas(canvas: HTMLCanvasElement, theme: Theme) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const isLight = theme === "light";

  // 1. Theme-matched Background
  const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, h * 0.7);
  if (isLight) {
    bgGrad.addColorStop(0, "#FFFFFF");
    bgGrad.addColorStop(0.75, "#F8FAF6");
    bgGrad.addColorStop(1, "#EEF2EB");
  } else {
    bgGrad.addColorStop(0, "#111811");
    bgGrad.addColorStop(0.7, "#0D120E");
    bgGrad.addColorStop(1, "#080B09");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle Micro-Grid Security Texture
  ctx.strokeStyle = isLight ? "rgba(57, 122, 50, 0.05)" : "rgba(163, 232, 135, 0.04)";
  ctx.lineWidth = 1;
  const gridSize = 32;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const primaryRim = isLight ? "#397A32" : "#A3E887";

  // 3. Outer Chamfered Rim
  ctx.strokeStyle = primaryRim;
  ctx.lineWidth = 10;
  ctx.shadowColor = isLight ? "rgba(54, 107, 42, 0.18)" : "rgba(163, 232, 135, 0.4)";
  ctx.shadowBlur = isLight ? 8 : 16;
  drawChamferedRect(ctx, 28, 28, w - 56, h - 56, 36);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 4. Inner Precision Pinstripe
  ctx.strokeStyle = isLight ? "#DCE5D8" : "rgba(163, 232, 135, 0.35)";
  ctx.lineWidth = 2.5;
  drawChamferedRect(ctx, 44, 44, w - 88, h - 88, 26);
  ctx.stroke();

  // 5. Corner Reinforcement Brackets & Tech Crosshairs
  const bracketSize = 54;
  ctx.strokeStyle = primaryRim;
  ctx.lineWidth = 4;

  // Top-Left Bracket
  ctx.beginPath();
  ctx.moveTo(48, 48 + bracketSize);
  ctx.lineTo(48, 48);
  ctx.lineTo(48 + bracketSize, 48);
  ctx.stroke();

  // Top-Right Bracket
  ctx.beginPath();
  ctx.moveTo(w - 48 - bracketSize, 48);
  ctx.lineTo(w - 48, 48);
  ctx.lineTo(w - 48, 48 + bracketSize);
  ctx.stroke();

  // Bottom-Left Bracket
  ctx.beginPath();
  ctx.moveTo(48, h - 48 - bracketSize);
  ctx.lineTo(48, h - 48);
  ctx.lineTo(48 + bracketSize, h - 48);
  ctx.stroke();

  // Bottom-Right Bracket
  ctx.beginPath();
  ctx.moveTo(w - 48 - bracketSize, h - 48);
  ctx.lineTo(w - 48, h - 48);
  ctx.lineTo(w - 48, h - 48 - bracketSize);
  ctx.stroke();

  // Corner Crosshairs (+)
  const cross = (cx: number, cy: number) => {
    ctx.strokeStyle = isLight ? "rgba(57, 122, 50, 0.65)" : "rgba(163, 232, 135, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();
  };
  cross(85, 85);
  cross(w - 85, 85);
  cross(85, h - 85);
  cross(w - 85, h - 85);

  // 6. Top Clip Slot Graphic Accent
  ctx.fillStyle = isLight ? "#EEF2EB" : "#080B09";
  ctx.beginPath();
  ctx.roundRect(w / 2 - 95, 48, 190, 24, 12);
  ctx.fill();
  ctx.strokeStyle = primaryRim;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 7. Center Name: High-End Hero Typography
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const textMain = isLight ? "#152015" : "#F4F7F2";
  const textMuted = isLight ? "#4A5A48" : "rgba(244, 247, 242, 0.62)";
  const monoFont = "'Courier New', monospace";

  // Pass header label
  ctx.fillStyle = primaryRim;
  ctx.font = `bold 30px ${monoFont}`;
  ctx.fillText("// IDENTIFICATION PASS //", w / 2, 190);

  ctx.shadowColor = isLight ? "transparent" : "rgba(163, 232, 135, 0.45)";
  ctx.shadowBlur = isLight ? 0 : 28;

  ctx.fillStyle = textMain;
  ctx.font = "bold 84px system-ui, -apple-system, sans-serif";
  ctx.fillText("MALEESHA", w / 2, 420);
  ctx.fillText("MADDEGODA", w / 2, 530);

  // Accent bar under the name
  ctx.shadowBlur = 0;
  ctx.fillStyle = primaryRim;
  ctx.fillRect(w / 2 - 120, 610, 240, 4);

  // Role / education details
  ctx.fillStyle = textMain;
  ctx.font = `bold 40px ${monoFont}`;
  ctx.fillText("AI & ML ENGINEER", w / 2, 700);
  ctx.fillStyle = textMuted;
  ctx.font = `34px ${monoFont}`;
  ctx.fillText("Computer Vision | Full-Stack", w / 2, 760);
  ctx.fillText("SLIIT  |  B.Sc. (Hons) IT", w / 2, 830);
  ctx.fillText("Sri Lanka", w / 2, 885);

  // Status chip
  ctx.fillStyle = isLight ? "rgba(57, 122, 50, 0.12)" : "rgba(163, 232, 135, 0.12)";
  ctx.beginPath();
  ctx.roundRect(w / 2 - 230, 950, 460, 70, 35);
  ctx.fill();
  ctx.strokeStyle = primaryRim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = primaryRim;
  ctx.beginPath();
  ctx.arc(w / 2 - 175, 985, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `bold 30px ${monoFont}`;
  ctx.textAlign = "left";
  ctx.fillText("OPEN TO OPPORTUNITIES", w / 2 - 150, 986);
  ctx.textAlign = "center";

  // Deterministic barcode strip
  const barTop = 1110;
  const barH = 110;
  const barLeft = w / 2 - 260;
  ctx.fillStyle = textMain;
  let bx = barLeft;
  let seed = 7;
  while (bx < barLeft + 520) {
    seed = (seed * 9301 + 49297) % 233280;
    const bw = 3 + (seed % 3) * 3;
    ctx.fillRect(bx, barTop, bw, barH);
    bx += bw + 3 + (seed % 2) * 3;
  }
  ctx.fillStyle = textMuted;
  ctx.font = `26px ${monoFont}`;
  ctx.fillText("MM-2028-AI-ML", w / 2, barTop + barH + 36);
}

/** Generate Strap Repeating Texture matched to active theme */
function generateStrapTexture(theme: Theme): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  const isLight = theme === "light";

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  if (isLight) {
    grad.addColorStop(0, "#2C6026");
    grad.addColorStop(0.25, "#397A32");
    grad.addColorStop(0.5, "#4D9140");
    grad.addColorStop(0.75, "#397A32");
    grad.addColorStop(1, "#2C6026");
  } else {
    grad.addColorStop(0, "#76BD63");
    grad.addColorStop(0.25, "#A3E887");
    grad.addColorStop(0.5, "#D6F7C8");
    grad.addColorStop(0.75, "#A3E887");
    grad.addColorStop(1, "#76BD63");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = isLight ? "#A3E887" : "#F4F7F2";
  ctx.fillRect(0, 0, 1024, 6);
  ctx.fillRect(0, 122, 1024, 6);

  ctx.fillStyle = isLight ? "rgba(255, 255, 255, 0.25)" : "rgba(8, 11, 9, 0.45)";
  ctx.fillRect(0, 14, 1024, 2);
  ctx.fillRect(0, 112, 1024, 2);

  ctx.fillStyle = isLight ? "#FFFFFF" : "#080B09";
  ctx.font = "bold 38px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("MALEESHA MADDEGODA // AI & ML // SLIIT //", 512, 75);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The 3D Physics Lanyard Band and Badge Component */
function LanyardScene({
  theme,
  onHoverChange,
  isDragging,
  setIsDragging,
  isFlipped,
  setIsFlipped,
}: {
  theme: Theme;
  onHoverChange: (hovered: boolean) => void;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  isFlipped: boolean;
  setIsFlipped: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { gl, viewport } = useThree();
  const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());

  // Load profile photo directly into GPU memory with Drei's useTexture
  const rawTexture = useTexture("/profile.jpg");
  const profileTexture = useMemo(() => {
    const tex = rawTexture.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.repeat.set(0.75, 1);
    tex.offset.set(0.125, 0);
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    return tex;
  }, [rawTexture, maxAniso]);

  const fixed = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  const cardMeshRef = useRef<THREE.Group>(null!);
  const bandRef = useRef<THREE.Mesh<MeshLineGeometry>>(null!);
  const glowBandRef = useRef<THREE.Mesh<MeshLineGeometry>>(null!);

  const backCanvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1480;
    drawBackCanvas(c, theme);
    return c;
  }, [theme]);

  const backTexture = useMemo(() => {
    const tex = new THREE.CanvasTexture(backCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }, [backCanvas, maxAniso]);

  const strapTexture = useMemo(() => generateStrapTexture(theme), [theme]);

  useEffect(() => {
    return () => {
      profileTexture.dispose();
    };
  }, [profileTexture]);

  useEffect(() => {
    return () => {
      backTexture.dispose();
    };
  }, [backTexture]);

  useEffect(() => {
    return () => {
      strapTexture.dispose();
    };
  }, [strapTexture]);

  const rimColor = theme === "light" ? "#397A32" : "#A3E887";
  const casingColor = theme === "light" ? "#FFFFFF" : "#111811";
  const innerTrimColor = theme === "light" ? "#DCE5D8" : "#1D281F";

  // Top anchor positioned flush at the very top edge of canvas
  const topAnchorY = viewport.height / 2 + 0.05;

  // Compact rope joints: 0.15 per segment (total 0.45 units rope)
  const ropeSegment = 0.15;
  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], ropeSegment]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], ropeSegment]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], ropeSegment]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.4, 0]]);

  // CatmullRom curve for flexible lanyard strap
  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, topAnchorY, 0),
        new THREE.Vector3(0.03, topAnchorY - 0.15, 0),
        new THREE.Vector3(-0.03, topAnchorY - 0.3, 0),
        new THREE.Vector3(0, topAnchorY - 0.45, 0),
      ])
  );

  // Pointer Dragging and Throw Mechanics
  const dragOffset = useRef<THREE.Vector3 | null>(null);
  const pointerDownInfo = useRef({ x: 0, y: 0, time: 0 });
  const isDraggingRef = useRef(false);
  const prevPosition = useRef(new THREE.Vector3());
  const throwVelocity = useRef(new THREE.Vector3());
  const planeRef = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const raycaster = useMemo(() => new THREE.Raycaster(), []);

  // Global window pointer up fail-safe to prevent stuck drag states
  useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (isDraggingRef.current && card.current) {
        card.current.setBodyType(0 /* Dynamic */, true);
        card.current.wakeUp();
        dragOffset.current = null;
        isDraggingRef.current = false;
        setIsDragging(false);
      }
    };

    window.addEventListener("pointerup", handleGlobalPointerUp);
    window.addEventListener("pointercancel", handleGlobalPointerUp);
    return () => {
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", handleGlobalPointerUp);
    };
  }, [setIsDragging]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    const isTouch = e.pointerType === "touch";

    pointerDownInfo.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
    };

    // On mobile touch devices, do NOT call preventDefault() or capture pointer immediately,
    // so vertical scrolling (pan-y) flows naturally across the entire screen!
    if (isTouch) {
      return;
    }

    // Desktop Mouse Dragging: full 3D drag & throw capability
    e.stopPropagation();

    try {
      (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
    } catch {}
    try {
      gl.domElement?.setPointerCapture?.(e.pointerId);
    } catch {}

    if (card.current) {
      card.current.setBodyType(2 /* KinematicPositionBased */, true);
      card.current.wakeUp();

      const pos = card.current.translation();
      prevPosition.current.set(pos.x, pos.y, pos.z);
      throwVelocity.current.set(0, 0, 0);

      const hitPoint = e.point;
      dragOffset.current = new THREE.Vector3().copy(hitPoint).sub(new THREE.Vector3(pos.x, pos.y, pos.z));
      isDraggingRef.current = true;
      setIsDragging(true);
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    try {
      (e.target as Element | null)?.releasePointerCapture?.(e.pointerId);
    } catch {}
    try {
      gl.domElement?.releasePointerCapture?.(e.pointerId);
    } catch {}

    const dx = e.clientX - pointerDownInfo.current.x;
    const dy = e.clientY - pointerDownInfo.current.y;
    const dist = Math.hypot(dx, dy);
    const elapsed = performance.now() - pointerDownInfo.current.time;

    // If gesture was a tap / quick click with minimal movement, flip between front and back!
    if (dist < 10 && elapsed < 450) {
      setIsFlipped((prev) => !prev);
    }

    if (card.current && isDraggingRef.current) {
      card.current.setBodyType(0 /* Dynamic */, true);
      card.current.wakeUp();

      if (dist >= 10) {
        // Apply smooth throw momentum on release
        const vel = throwVelocity.current;
        card.current.setLinvel({ x: vel.x, y: vel.y, z: vel.z }, true);
        card.current.setAngvel(
          {
            x: (Math.random() - 0.5) * 2,
            y: 0,
            z: -vel.x * 0.3,
          },
          true
        );
      } else {
        // Gentle subtle nudge on click
        card.current.applyImpulse(
          { x: (Math.random() - 0.5) * 0.08, y: 0.04, z: 0.08 },
          true
        );
      }
    }

    dragOffset.current = null;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  // Frame update loop
  useFrame((state, delta) => {
    // 1. Update Strap along CatmullRomCurve3
    if (fixed.current && j1.current && j2.current && j3.current && card.current && bandRef.current) {
      const p0 = fixed.current.translation();
      const p1 = j1.current.translation();
      const p2 = j2.current.translation();
      const p3 = j3.current.translation();

      curve.points[0].set(p0.x, p0.y, p0.z);
      curve.points[1].set(p1.x, p1.y, p1.z);
      curve.points[2].set(p2.x, p2.y, p2.z);
      curve.points[3].set(p3.x, p3.y, p3.z);

      const points = curve.getPoints(32);
      bandRef.current.geometry.setPoints(points);
      if (glowBandRef.current) {
        glowBandRef.current.geometry.setPoints(points);
      }
    }

    // 2. Cursor Drag Tracking in 3D
    if (dragOffset.current && card.current && isDraggingRef.current) {
      raycaster.setFromCamera(state.pointer, state.camera);
      const target = new THREE.Vector3();
      const currentZ = card.current.translation().z;
      planeRef.current.constant = -currentZ;

      if (raycaster.ray.intersectPlane(planeRef.current, target)) {
        const nextX = target.x - dragOffset.current.x;
        const nextY = target.y - dragOffset.current.y;
        const nextZ = target.z - dragOffset.current.z;

        if (delta > 0) {
          throwVelocity.current.set(
            (nextX - prevPosition.current.x) / delta,
            (nextY - prevPosition.current.y) / delta,
            (nextZ - prevPosition.current.z) / delta
          );
          throwVelocity.current.clampLength(0, 20);
        }

        prevPosition.current.set(nextX, nextY, nextZ);
        card.current.setNextKinematicTranslation({ x: nextX, y: nextY, z: nextZ });

        // Wake up rope joints so strap bends dynamically while dragging
        [j1, j2, j3].forEach((j) => j.current?.wakeUp());
      }
    }

    // 3. Smooth Flip Rotation inside inner card mesh (lerp Y axis)
    if (cardMeshRef.current) {
      const targetY = isFlipped ? Math.PI : 0;
      cardMeshRef.current.rotation.y = THREE.MathUtils.lerp(
        cardMeshRef.current.rotation.y,
        targetY,
        Math.min(1, delta * 10)
      );

      // Subtle hover tilt when hovered and not dragged
      if (!isDragging) {
        const tiltX = -state.pointer.y * 0.12;
        const tiltZ = state.pointer.x * 0.12;
        cardMeshRef.current.rotation.x = THREE.MathUtils.lerp(cardMeshRef.current.rotation.x, tiltX, delta * 4);
        cardMeshRef.current.rotation.z = THREE.MathUtils.lerp(cardMeshRef.current.rotation.z, tiltZ, delta * 4);
      } else {
        cardMeshRef.current.rotation.x = THREE.MathUtils.lerp(cardMeshRef.current.rotation.x, 0, delta * 6);
        cardMeshRef.current.rotation.z = THREE.MathUtils.lerp(cardMeshRef.current.rotation.z, 0, delta * 6);
      }
    }
  });

  return (
    <>
      {/* Top Fixed Anchor positioned flush at the very top edge of canvas */}
      <RigidBody ref={fixed} type="fixed" position={[0, topAnchorY, 0]} />

      {/* Dynamic Rope Joints matching 0.15 segment length */}
      <RigidBody
        ref={j1}
        position={[0.03, topAnchorY - 0.15, 0]}
        colliders={false}
        linearDamping={2.5}
        angularDamping={2.5}
        mass={0.05}
      >
        <CuboidCollider args={[0.04, 0.04, 0.04]} />
      </RigidBody>

      <RigidBody
        ref={j2}
        position={[-0.03, topAnchorY - 0.3, 0]}
        colliders={false}
        linearDamping={2.5}
        angularDamping={2.5}
        mass={0.05}
      >
        <CuboidCollider args={[0.04, 0.04, 0.04]} />
      </RigidBody>

      <RigidBody
        ref={j3}
        position={[0, topAnchorY - 0.45, 0]}
        colliders={false}
        linearDamping={2.5}
        angularDamping={2.5}
        mass={0.05}
      >
        <CuboidCollider args={[0.04, 0.04, 0.04]} />
      </RigidBody>

      {/* Outer Glowing Neon Halo */}
      <mesh ref={glowBandRef}>
        <meshLineGeometry />
        <meshLineMaterial
          transparent
          lineWidth={0.38}
          color={rimColor}
          opacity={theme === "light" ? 0.25 : 0.42}
          depthTest={false}
        />
      </mesh>

      {/* Core Bold Glowing Light-Green Strap */}
      <mesh ref={bandRef}>
        <meshLineGeometry />
        <meshLineMaterial
          transparent
          lineWidth={0.24}
          color="#ffffff"
          map={strapTexture}
          useMap={1}
          repeat={new THREE.Vector2(2, 1)}
          depthTest={false}
        />
      </mesh>

      {/* Card Rigid Body - enabledRotations locks Y-spin so card never spins backwards on its own */}
      <RigidBody
        ref={card}
        position={[0, topAnchorY - 1.85, 0]}
        colliders={false}
        linearDamping={2}
        angularDamping={2.2}
        enabledRotations={[true, false, true]}
        mass={1}
      >
        <CuboidCollider args={[0.92, 1.33, 0.04]} />

        {/* Card Inner Mesh Group (handles flip and tilt smoothly) */}
        <group
          ref={cardMeshRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerOver={() => onHoverChange(true)}
          onPointerOut={() => onHoverChange(false)}
        >
          {/* 1. OUTER ACCENT BEZEL */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.86, 2.66, 0.024]} />
            <meshStandardMaterial
              color={rimColor}
              emissive={rimColor}
              emissiveIntensity={theme === "light" ? 0.22 : 0.55}
              roughness={0.25}
              metalness={theme === "light" ? 0.45 : 0.8}
            />
          </mesh>

          {/* 2. CHASSIS / BADGE CASING */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[1.82, 2.62, 0.034]} />
            <meshStandardMaterial
              color={casingColor}
              metalness={theme === "light" ? 0.15 : 0.85}
              roughness={theme === "light" ? 0.45 : 0.25}
            />
          </mesh>

          {/* 3. FRONT PHOTO INNER BEZEL TRIM */}
          <mesh position={[0, 0, 0.0175]}>
            <planeGeometry args={[1.72, 2.50]} />
            <meshBasicMaterial color={innerTrimColor} side={THREE.FrontSide} />
          </mesh>

          {/* 4. FRONT FACE: ONLY THE PROFILE PHOTO */}
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[1.68, 2.46]} />
            <meshBasicMaterial map={profileTexture} toneMapped={false} side={THREE.FrontSide} />
          </mesh>

          {/* 5. FRONT FOUR CORNER ACCENT BRACKETS */}
          {[
            [-0.82, 1.21],
            [0.82, 1.21],
            [-0.82, -1.21],
            [0.82, -1.21],
          ].map(([cx, cy], i) => (
            <mesh key={`front-bracket-${i}`} position={[cx, cy, 0.019]}>
              <boxGeometry args={[0.07, 0.07, 0.005]} />
              <meshStandardMaterial
                color={rimColor}
                emissive={rimColor}
                emissiveIntensity={theme === "light" ? 0.25 : 0.7}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* 6. BACK FACE INNER BEZEL TRIM */}
          <mesh position={[0, 0, -0.0175]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.72, 2.50]} />
            <meshBasicMaterial color={innerTrimColor} side={THREE.FrontSide} />
          </mesh>

          {/* 7. BACK FACE: EXECUTIVE CYBER PASS - ONLY THE NAME */}
          <mesh position={[0, 0, -0.018]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.68, 2.46]} />
            <meshBasicMaterial map={backTexture} toneMapped={false} side={THREE.FrontSide} />
          </mesh>

          {/* 8. BACK FOUR CORNER ACCENT BRACKETS */}
          {[
            [-0.82, 1.21],
            [0.82, 1.21],
            [-0.82, -1.21],
            [0.82, -1.21],
          ].map(([cx, cy], i) => (
            <mesh key={`back-bracket-${i}`} position={[cx, cy, -0.019]} rotation={[0, Math.PI, 0]}>
              <boxGeometry args={[0.07, 0.07, 0.005]} />
              <meshStandardMaterial
                color={rimColor}
                emissive={rimColor}
                emissiveIntensity={theme === "light" ? 0.25 : 0.7}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* 9. TOP METAL CLIP & FASTENER ASSEMBLY */}
          <group position={[0, 1.34, 0]}>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.38, 0.11, 0.08]} />
              <meshStandardMaterial color={theme === "light" ? "#465446" : "#2d382f"} metalness={0.9} roughness={0.2} />
            </mesh>

            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.40, 0.02, 0.085]} />
              <meshStandardMaterial
                color={rimColor}
                emissive={rimColor}
                emissiveIntensity={theme === "light" ? 0.25 : 0.65}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>

            <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.08, 0.025, 16, 28]} />
              <meshStandardMaterial color={rimColor} metalness={0.8} roughness={0.18} />
            </mesh>
          </group>
        </group>
      </RigidBody>
    </>
  );
}

/** 2D Cyber Pass Fallback when WebGL is unsupported, reduced motion is preferred, or 3D errors */
function LanyardFallbackCard({
  isFlipped,
  onFlip,
}: {
  isFlipped: boolean;
  onFlip: () => void;
}) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 select-none">
      <div className="w-[240px] max-w-full sm:w-[260px] max-md:h-[310px] md:h-[360px] border-2 border-[var(--accent)] bg-[var(--surface-primary)] shadow-[var(--shadow-card)] relative flex flex-col overflow-hidden">
        <div className="h-3.5 bg-[var(--accent)] w-full flex items-center justify-center">
          <span className="font-mono text-[8px] font-bold text-[var(--accent-contrast)] tracking-widest uppercase">
            SLIIT // AI &amp; ML
          </span>
        </div>

        {isFlipped ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-[var(--surface-secondary)]">
            <span className="font-mono text-[10px] tracking-[0.25em] text-[var(--accent)] font-semibold uppercase mb-3">
              IDENTIFICATION PASS
            </span>
            <p className="font-heading text-2xl font-black uppercase text-[var(--text-primary)] leading-tight">
              {personalInfo.name}
            </p>
            <div className="w-24 h-0.5 bg-[var(--accent)] my-4" />
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              {personalInfo.specialization}
            </p>
            <p className="font-mono text-[11px] text-[var(--text-muted)] mt-1">
              {personalInfo.university} · {personalInfo.location}
            </p>
          </div>
        ) : (
          <div className="relative flex-1 m-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden">
            <Image
              src="/profile.jpg"
              alt={personalInfo.name}
              fill
              sizes="260px"
              className="object-cover object-top"
            />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onFlip}
        className="mt-4 px-4 py-1.5 bg-[var(--surface-primary)] border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-all font-mono text-[0.72rem] font-bold tracking-wider uppercase flex items-center gap-2 shadow-[var(--shadow-card)] cursor-pointer rounded-sm"
      >
        <span>{isFlipped ? "⤾ FLIP TO PHOTO" : "⤾ FLIP TO NAME"}</span>
      </button>
    </div>
  );
}

class LanyardErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("3D Lanyard fallback activated:", error.message);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const subscribeNoop = () => () => {};

/** The Main Interactive 3D Lanyard Component */
export default function Lanyard() {
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [webglLost, setWebglLost] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const hostRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const isNarrowMobile = isClient && typeof window !== "undefined" && window.innerWidth < 768;
  const webglReady = isClient
    ? isWebGLSupported() && !prefersReducedMotion() && !getDevice3DCapability().constrainedMobile
    : null;

  // Pause rendering + physics when the badge is scrolled out of view
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [webglReady, webglLost]);

  const fallbackUI = (
    <LanyardFallbackCard
      isFlipped={isFlipped}
      onFlip={() => setIsFlipped((prev) => !prev)}
    />
  );

  if (webglReady === null) {
    return (
      <div className="w-full h-full flex items-center justify-center font-mono text-xs text-[var(--accent)] tracking-[0.2em]">
        INITIALIZING PASS...
      </div>
    );
  }

  if (!webglReady || webglLost) {
    return fallbackUI;
  }

  return (
    <LanyardErrorBoundary fallback={fallbackUI}>
      <div
        ref={hostRef}
        className="w-full h-full relative select-none overflow-visible touch-pan-y"
        style={{
          cursor: isDragging ? "grabbing" : hovered ? "pointer" : "default",
          touchAction: "pan-y",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        <Canvas
          frameloop={onScreen ? "always" : "never"}
          camera={{ position: [0, 0, 12], fov: 25 }}
          dpr={isNarrowMobile ? [1, 1.5] : [1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              (e) => {
                e.preventDefault();
                setWebglLost(true);
              },
              { once: true }
            );
          }}
          className="w-full h-full overflow-visible touch-pan-y"
          style={{ touchAction: "pan-y" }}
        >
          {/* Crisp neutral studio lighting */}
          <ambientLight intensity={1.5} />
          <directionalLight position={[0, 4, 8]} intensity={2.0} color="#ffffff" />
          <directionalLight position={[-4, 1, 4]} intensity={0.8} color="#ffffff" />
          <directionalLight position={[4, -1, 4]} intensity={0.8} color="#ffffff" />
          <pointLight position={[0, 0, 6]} intensity={1.0} color="#ffffff" distance={10} />

          {/* Procedural environment lighting (zero external HDR network fetches) */}
          <Environment resolution={128} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer form="rect" intensity={2} position={[0, 5, -9]} scale={[10, 10, 1]} color="#ffffff" />
              <Lightformer form="rect" intensity={1.5} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} color="#d6f7c8" />
              <Lightformer form="rect" intensity={1.5} position={[5, -1, -1]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} color="#ffffff" />
            </group>
          </Environment>

          {/* Physics Simulation */}
          <Physics gravity={[0, -32, 0]} interpolate timeStep={1 / 60}>
            <Suspense fallback={null}>
              <LanyardScene
                theme={theme}
                onHoverChange={setHovered}
                isDragging={isDragging}
                setIsDragging={setIsDragging}
                isFlipped={isFlipped}
                setIsFlipped={setIsFlipped}
              />
            </Suspense>
          </Physics>
        </Canvas>

        {/* Floating Interactive Badge Hint Button */}
        <button
          type="button"
          aria-label={isFlipped ? "Flip badge to show photo" : "Flip badge to show name"}
          onClick={(e) => {
            e.stopPropagation();
            setIsFlipped((prev) => !prev);
          }}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 max-md:min-h-[44px] bg-[var(--surface-primary)] border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-all font-mono text-[0.72rem] font-bold tracking-wider uppercase flex items-center gap-2 shadow-[var(--shadow-card)] cursor-pointer z-40 rounded-sm whitespace-nowrap"
          title="Click to flip badge front and back"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" />
          <span>{isFlipped ? "⤾ FLIP TO PHOTO" : "⤾ FLIP TO NAME"}</span>
        </button>
      </div>
    </LanyardErrorBoundary>
  );
}
