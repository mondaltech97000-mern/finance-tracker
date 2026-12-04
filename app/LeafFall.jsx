
"use client";

import { useEffect, useRef } from "react";

export default function LeafFall({
  count = 35,
  wind = 0,
  enabled = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let animationId;
    let leaves = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    const colors = [
      "#D97706",
      "#EA580C",
      "#B45309",
      "#CA8A04",
      "#A16207",
      "#DC2626",
    ];

    const resizeCanvas = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const createLeaf = (randomY = true) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20,
      size: 7 + Math.random() * 9,
      speed: 0.8 + Math.random() * 1.2,
      angle: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.04,
      sway: 0.5 + Math.random(),
      color: colors[Math.floor(Math.random() * colors.length)],
    });

    const createLeaves = () => {
      leaves = Array.from(
        { length: count },
        () => createLeaf(true)
      );
    };

    const drawLeaf = (leaf) => {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation);

      ctx.beginPath();
      ctx.moveTo(0, -leaf.size);
      ctx.quadraticCurveTo(
        leaf.size * 1.2,
        -leaf.size * 0.4,
        0,
        leaf.size
      );
      ctx.quadraticCurveTo(
        -leaf.size * 1.2,
        -leaf.size * 0.4,
        0,
        -leaf.size
      );

      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.85;
      ctx.fill();

      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      leaves.forEach((leaf) => {
        leaf.angle += 0.015;
        leaf.rotation += leaf.rotationSpeed;

        leaf.x +=
          wind * 0.35 +
          Math.sin(leaf.angle) * leaf.sway;

        leaf.y += leaf.speed;

        if (leaf.y > height + 25) {
          Object.assign(leaf, createLeaf(false));
        }

        if (leaf.x < -25) leaf.x = width + 25;
        if (leaf.x > width + 25) leaf.x = -25;

        drawLeaf(leaf);
      });

      animationId = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      cancelAnimationFrame(animationId);
      ctx.clearRect(0, 0, width, height);

      if (!enabled || motionQuery.matches) return;

      createLeaves();
      animate();
    };

    resizeCanvas();
    startAnimation();

    const handleResize = () => {
      resizeCanvas();
      startAnimation();
    };

    window.addEventListener("resize", handleResize);
    motionQuery.addEventListener("change", startAnimation);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", startAnimation);
    };
  }, [count, wind, enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="leaf-fall-canvas"
      aria-hidden="true"
    />
  );
}
