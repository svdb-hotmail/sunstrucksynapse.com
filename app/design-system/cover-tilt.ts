import type { PointerEvent } from "react";

export const coverTiltHandlers = {
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      return;
    const cover = event.currentTarget;
    const bounds = cover.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    cover.style.setProperty("--cover-tilt-x", `${(0.5 - y) * 8}deg`);
    cover.style.setProperty("--cover-tilt-y", `${(x - 0.5) * 8}deg`);
  },
  onPointerLeave(event: PointerEvent<HTMLElement>) {
    const { style } = event.currentTarget;
    style.removeProperty("--cover-tilt-x");
    style.removeProperty("--cover-tilt-y");
  },
};
