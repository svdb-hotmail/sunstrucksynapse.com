import { useEffect, useRef, type PointerEvent } from "react";

const MAX_SPIN_SPEED = 0.6; // Degrees per millisecond.
const SWIPE_GAIN = 1.2;
const SPIN_RESPONSE_MS = 38;

export function AboutDisc({ isPlaying }: { isPlaying: boolean }) {
  const drag = useRef<{
    pointerId: number;
    centerX: number;
    centerY: number;
    minimumRadius: number;
    x: number;
    y: number;
    time: number;
    velocity: number;
  } | null>(null);
  const rotation = useRef(0);
  const coastFrame = useRef(0);
  const returnTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      cancelAnimationFrame(coastFrame.current);
      window.clearTimeout(returnTimer.current);
    },
    [],
  );

  function rotate(disc: HTMLDivElement, degrees: number) {
    rotation.current = (rotation.current + degrees) % 360;
    disc.style.setProperty("--about-disc-spin", `${rotation.current}deg`);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    drag.current = null;
    const disc = event.currentTarget;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let velocity =
      event.type === "pointerup" && event.timeStamp - active.time <= 100 ? active.velocity : 0;
    let previousTime = performance.now();

    function settle() {
      rotation.current = 0;
      disc.style.removeProperty("--about-disc-spin");
      delete disc.dataset.spinning;
    }

    function scheduleReturn() {
      const distance = ((-rotation.current + 540) % 360) - 180;
      if (Math.abs(distance) < 0.01) {
        settle();
        return;
      }

      returnTimer.current = window.setTimeout(() => {
        const start = performance.now();
        let previousProgress = 0;

        function drift(time: number) {
          if (!motion.matches) {
            settle();
            return;
          }
          const progress = Math.min(1, Math.max(0, (time - start) / 2800));
          const eased = progress * progress * (3 - 2 * progress);
          rotate(disc, distance * (eased - previousProgress));
          previousProgress = eased;
          if (progress < 1) coastFrame.current = requestAnimationFrame(drift);
          else settle();
        }

        coastFrame.current = requestAnimationFrame(drift);
      }, 2800);
    }

    function coast(time: number) {
      if (!motion.matches) {
        settle();
        return;
      }
      if (Math.abs(velocity) < 0.008) {
        scheduleReturn();
        return;
      }
      const elapsed = Math.max(0, time - previousTime);
      previousTime = time;
      const decay = Math.exp(-elapsed / 470);
      rotate(disc, velocity * 470 * (1 - decay));
      velocity *= decay;
      coastFrame.current = requestAnimationFrame(coast);
    }

    coastFrame.current = requestAnimationFrame(coast);
  }

  return (
    <div
      className="about-disc"
      data-playing={isPlaying || undefined}
      onPointerDown={(event) => {
        if (
          event.button !== 0 ||
          drag.current ||
          !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
        )
          return;

        event.preventDefault();
        cancelAnimationFrame(coastFrame.current);
        window.clearTimeout(returnTimer.current);
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.spinning = "true";
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        drag.current = {
          pointerId: event.pointerId,
          centerX,
          centerY,
          minimumRadius: Math.min(width, height) * 0.18,
          x: event.clientX - centerX,
          y: event.clientY - centerY,
          time: event.timeStamp,
          velocity: 0,
        };
      }}
      onPointerMove={(event) => {
        const active = drag.current;
        if (!active || active.pointerId !== event.pointerId) return;

        const x = event.clientX - active.centerX;
        const y = event.clientY - active.centerY;
        const elapsed = Math.max(0, event.timeStamp - active.time);
        // The cross product measures tangential motion. Radial swipes add no spin.
        const radiusSquared = Math.max(
          active.minimumRadius ** 2,
          active.x ** 2 + active.y ** 2,
          x ** 2 + y ** 2,
        );
        const tangent = active.x * y - active.y * x;
        const speed =
          (tangent * 180 * SWIPE_GAIN) / (Math.PI * radiusSquared * Math.max(8, elapsed));
        const target = Math.max(-MAX_SPIN_SPEED, Math.min(MAX_SPIN_SPEED, speed));
        const step = Math.min(elapsed, 32);
        active.velocity += (target - active.velocity) * (1 - Math.exp(-step / SPIN_RESPONSE_MS));
        active.x = x;
        active.y = y;
        active.time = event.timeStamp;
        rotate(event.currentTarget, active.velocity * step);
      }}
      onPointerUp={release}
      onLostPointerCapture={release}
    >
      <span>SS</span>
    </div>
  );
}
