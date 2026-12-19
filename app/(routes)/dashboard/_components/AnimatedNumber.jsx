"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";

// Counts a number up (or down) smoothly whenever the value changes
export default function AnimatedNumber({
  value,
  format = (v) => String(Math.round(v)),
  duration = 1.1,
}) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const controls = animate(previous.current, Number(value) || 0, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => {
        previous.current = latest;
        setDisplay(latest);
      },
    });

    return () => controls.stop();
  }, [value, duration]);

  return <>{format(display)}</>;
}