
"use client";

import { useEffect, useRef } from "react";

export default function Snowfall({
  count = 100,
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
    let flakes = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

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

    const createFlake = (randomY = true) => {
      const layer = Math.floor(Math.random() * 3);

      const settings = [
        { size: 1, speed: 0.5, opacity: 0.35 },
        { size: 2, speed: 1.1, opacity: 0.6 },
        { size: 3.5, speed: 1.8, opacity: 0.9 },
      ][layer];

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        size: settings.size + Math.random() * 1.5,
        speed: settings.speed + Math.random() * 0.7,
        opacity: settings.opacity,
        sway: Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        layer,
      };
    };

    const createFlakes = () => {
      flakes = Array.from(
        { length: count },
        () => createFlake(true)
      );
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      flakes.forEach((flake) => {
        flake.angle += 0.012;

        flake.x +=
          wind * 0.35 +
          Math.sin(flake.angle) * flake.sway;

        flake.y += flake.speed;

        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }

        if (flake.x < -10) flake.x = width + 10;
        if (flake.x > width + 10) flake.x = -10;

        ctx.beginPath();
        ctx.arc(
          flake.x,
          flake.y,
          flake.size,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      cancelAnimationFrame(animationId);
      ctx.clearRect(0, 0, width, height);

      if (!enabled || motionQuery.matches) return;

      createFlakes();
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
      className="snowfall-canvas"
      aria-hidden="true"
    />
  );
}
