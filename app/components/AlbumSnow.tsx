import { useEffect, useRef, useSyncExternalStore } from "react";

const motionQuery = "(prefers-reduced-motion: no-preference)";

function showWinterSnow() {
  const month = new Date().getMonth();
  return (month === 11 || month === 0) && window.matchMedia(motionQuery).matches;
}

function subscribeToSeason(onChange: () => void) {
  const motion = window.matchMedia(motionQuery);
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  motion.addEventListener("change", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
    motion.removeEventListener("change", onChange);
  };
}

const noServerSnow = () => false;

export function useWinterSnowSeason() {
  return useSyncExternalStore(subscribeToSeason, showWinterSnow, noServerSnow);
}

export function SnowClearButton({ surface, title }: { surface: string; title: string }) {
  return (
    <button
      type="button"
      className="snow-clear"
      data-snow-clear={surface}
      aria-label={`Shake snow off ${title}`}
    />
  );
}

type Point = { x: number; y: number };
type SnowClump = { offset: number; radius: number };
type Surface = {
  key: string;
  corners: Point[];
  left: Point;
  right: Point;
  clumps: SnowClump[];
};
type Flake = Point & { radius: number; speed: number; phase: number };
type Spray = Point & { radius: number; vx: number; vy: number; age: number };

const maxClumpRadius = 7;
const clumpAspect = 0.65;
const mergeGap = 0.75;
const sprayLifetime = 0.65;

function surfaceCorners(element: HTMLElement, rect: DOMRect): Point[] {
  const transform = getComputedStyle(element).transform;
  if (transform === "none") {
    return [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.right, y: rect.bottom },
      { x: rect.left, y: rect.bottom },
    ];
  }

  // Align the transformed corners to the measured bounds of the tilted cover.
  const matrix = new DOMMatrixReadOnly(transform);
  const { offsetWidth: width, offsetHeight: height } = element;
  const corners = [
    new DOMPoint(0, 0),
    new DOMPoint(width, 0),
    new DOMPoint(width, height),
    new DOMPoint(0, height),
  ].map((point) => matrix.transformPoint(point));
  const minX = Math.min(...corners.map(({ x }) => x));
  const minY = Math.min(...corners.map(({ y }) => y));
  return corners.map(({ x, y }) => ({ x: rect.left + x - minX, y: rect.top + y - minY }));
}

function edgeAt(surface: Surface, x: number) {
  const fraction = (x - surface.left.x) / (surface.right.x - surface.left.x);
  return surface.left.y + (surface.right.y - surface.left.y) * fraction;
}

function mergeSnow(clumps: SnowClump[], incoming: SnowClump) {
  let { offset, radius } = incoming;
  // Check again after a merge because the wider clump can now reach another dot.
  for (let index = 0; index < clumps.length; ) {
    const neighbor = clumps[index];
    if (Math.abs(offset - neighbor.offset) > radius + neighbor.radius + mergeGap) {
      index++;
      continue;
    }
    const area = radius ** 2;
    const neighborArea = neighbor.radius ** 2;
    offset = (offset * area + neighbor.offset * neighborArea) / (area + neighborArea);
    radius = Math.min(maxClumpRadius, Math.sqrt(area + neighborArea));
    clumps.splice(index, 1);
    index = 0;
  }
  clumps.push({ offset, radius });
}

function makeFlake(bounds: Pick<DOMRect, "left" | "top" | "width">, spread = 0): Flake {
  return {
    x: bounds.left + Math.random() * bounds.width,
    y: bounds.top - 4 + Math.random() * spread,
    radius: 0.9 + Math.random() * 1.4,
    speed: 22 + Math.random() * 26,
    phase: Math.random() * Math.PI * 2,
  };
}

function runSnow(canvas: HTMLCanvasElement, page: HTMLElement, context: CanvasRenderingContext2D) {
  const deposits = new Map<string, SnowClump[]>();
  let surfaces: Surface[] = [];
  let masks: DOMRect[] = [];
  let flakes: Flake[] = [];
  let spray: Spray[] = [];
  let view = { left: 0, right: 0, top: 0, bottom: 0, width: 0 };
  let width = 0;
  let height = 0;
  let dirty = true;
  let frame = 0;
  let previousTime = 0;
  const invalidate = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(invalidate);
  resize.observe(page);
  let queueSidebarOpen = document.body.dataset.queueSidebar === "true";
  const mutations = new MutationObserver(() => {
    const sidebarOpen = document.body.dataset.queueSidebar === "true";
    if (sidebarOpen !== queueSidebarOpen) {
      queueSidebarOpen = sidebarOpen;
      // Launch the flakes from the cached edges before measuring the shifted cards.
      for (const surface of surfaces) scatterSnow(surface);
      deposits.clear();
    }
    invalidate();
  });
  mutations.observe(page, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-snow-surface", "open"],
  });
  mutations.observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
  mutations.observe(document.body, { attributes: true, attributeFilter: ["data-queue-sidebar"] });

  function measure() {
    dirty = false;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const pageBounds = page.getBoundingClientRect();
    // The route sets the vertical bounds. Snow also fills the side gutters.
    const left = 0;
    const right = width;
    view = {
      left,
      right,
      top: Math.max(0, pageBounds.top),
      bottom: Math.min(height, pageBounds.bottom),
      width: right - left,
    };
    surfaces = [];
    const currentKeys = new Set<string>();
    for (const element of page.querySelectorAll<HTMLElement>("[data-snow-surface]")) {
      const key = element.dataset.snowSurface!;
      currentKeys.add(key);
      const rect = element.getBoundingClientRect();
      if (!rect.width || rect.bottom < view.top - 16 || rect.top > view.bottom + 16) continue;
      const corners = surfaceCorners(element, rect);
      const [leftEdge, rightEdge] = corners;
      const clumps = deposits.get(key) ?? [];
      deposits.set(key, clumps);
      surfaces.push({ key, corners, left: leftEdge, right: rightEdge, clumps });
    }
    surfaces.sort((a, b) => Math.min(a.left.y, a.right.y) - Math.min(b.left.y, b.right.y));
    for (const key of deposits.keys()) {
      if (!currentKeys.has(key)) deposits.delete(key);
    }
    masks = Array.from(page.querySelectorAll("[data-snow-shield]"))
      // Content inside a closed details panel can still report a nonempty rectangle.
      .filter((element) => {
        const closedDetails = element.closest("details:not([open])");
        const summary = closedDetails?.firstElementChild;
        return !closedDetails || (summary?.matches("summary") && summary.contains(element));
      })
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width > 0 && rect.height > 0);
    const count = Math.max(24, Math.min(120, Math.round((view.width * height) / 8500)));
    flakes = flakes.slice(0, count);
    while (flakes.length < count) flakes.push(makeFlake(view, Math.max(0, view.bottom - view.top)));
  }

  function drawDot(x: number, y: number, radius: number, opacity: number) {
    context.globalAlpha = opacity;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.stroke();
    context.fill();
  }

  function settle(flake: Flake, previousY: number) {
    for (const surface of surfaces) {
      if (flake.x < surface.left.x || flake.x >= surface.right.x) continue;
      const edge = edgeAt(surface, flake.x);
      if (flake.y + flake.radius < edge - maxClumpRadius * clumpAspect * 2) continue;
      const offset = flake.x - surface.left.x;
      let top = edge;
      for (const clump of surface.clumps) {
        const distance = Math.abs(offset - clump.offset) / clump.radius;
        if (distance > 1) continue;
        const height = clump.radius * clumpAspect * (1 + Math.sqrt(1 - distance ** 2));
        top = Math.min(top, edge - height);
      }
      if (previousY + flake.radius > top || flake.y + flake.radius < top) continue;
      mergeSnow(surface.clumps, { offset, radius: 1.1 + flake.radius * 0.3 });
      return true;
    }
    return false;
  }

  function draw(time: number) {
    frame = requestAnimationFrame(draw);
    const elapsed = time - previousTime;
    if (elapsed < 30) return;
    const step = Math.min(elapsed / 1000, 0.05);
    previousTime = time;
    if (dirty) measure();
    context.clearRect(0, 0, width, height);
    if (view.width <= 0 || view.bottom <= view.top) return;

    context.save();
    context.beginPath();
    context.rect(view.left, view.top, view.width, view.bottom - view.top);
    context.clip();
    context.fillStyle = "#edf8ff";
    context.strokeStyle = "#607587";
    context.lineWidth = 0.65;

    for (let index = 0; index < flakes.length; index++) {
      const flake = flakes[index];
      const previousY = flake.y;
      flake.x += (5 + Math.sin(time / 1050 + flake.phase) * 11) * step;
      flake.y += flake.speed * step;
      if (flake.x < view.left - 4) flake.x = view.right + 4;
      if (flake.x > view.right + 4) flake.x = view.left - 4;
      if (settle(flake, previousY) || flake.y > view.bottom + 4) {
        flakes[index] = makeFlake(view);
      } else {
        drawDot(flake.x, flake.y, flake.radius, 0.65);
      }
    }

    context.globalAlpha = 0.9;
    for (const surface of surfaces) {
      const angle = Math.atan2(surface.right.y - surface.left.y, surface.right.x - surface.left.x);
      for (const { offset, radius } of surface.clumps) {
        const x = surface.left.x + offset;
        if (x >= surface.right.x) continue;
        const height = radius * clumpAspect;
        context.beginPath();
        context.ellipse(x, edgeAt(surface, x) - height, radius, height, angle, 0, Math.PI * 2);
        context.stroke();
        context.fill();
      }
    }

    spray = spray.filter((particle) => particle.age < sprayLifetime);
    for (const particle of spray) {
      particle.age += step;
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      particle.vy += 115 * step;
      drawDot(
        particle.x,
        particle.y,
        particle.radius,
        Math.max(0, 1 - particle.age / sprayLifetime),
      );
    }

    // Subtract the foreground from the layer so flakes stay behind the content.
    context.globalAlpha = 1;
    context.globalCompositeOperation = "destination-out";
    for (const { corners } of surfaces) {
      context.beginPath();
      context.moveTo(corners[0].x, corners[0].y);
      for (const { x, y } of corners.slice(1)) context.lineTo(x, y);
      context.closePath();
      context.fill();
    }
    for (const rect of masks)
      context.fillRect(rect.left - 2, rect.top - 2, rect.width + 4, rect.height + 4);
    context.restore();
  }

  function clearSnow(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLElement>("[data-snow-clear]");
    if (!control && event.target.closest("a, button, input, select, textarea, summary")) return;
    if (dirty) measure();
    let surface = surfaces.find((entry) => entry.key === control?.dataset.snowClear);
    if (!control) {
      let nearest = 24;
      for (const entry of surfaces) {
        const x = Math.max(entry.left.x, Math.min(entry.right.x, event.clientX));
        const distance = Math.hypot(x - event.clientX, edgeAt(entry, x) - event.clientY);
        if (distance >= nearest) continue;
        nearest = distance;
        surface = entry;
      }
    }
    if (surface) scatterSnow(surface);
  }

  function scatterSnow(surface: Surface) {
    const stride = Math.max(1, Math.ceil(surface.clumps.length / 28));
    for (let index = 0; index < surface.clumps.length; index += stride) {
      const { offset, radius } = surface.clumps[index];
      const x = surface.left.x + offset;
      if (x >= surface.right.x) continue;
      for (let fragment = 0; fragment < Math.ceil(radius / 2.5); fragment++) {
        spray.push({
          x,
          y: edgeAt(surface, x) - radius * clumpAspect,
          radius: Math.min(radius, 1.5),
          vx: Math.random() * 100 - 50,
          vy: -25 - Math.random() * 38,
          age: 0,
        });
      }
    }
    surface.clumps.length = 0;
  }

  frame = requestAnimationFrame(draw);
  page.addEventListener("click", clearSnow);
  window.addEventListener("resize", invalidate);
  window.addEventListener("scroll", invalidate, { capture: true, passive: true });
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    mutations.disconnect();
    page.removeEventListener("click", clearSnow);
    window.removeEventListener("resize", invalidate);
    window.removeEventListener("scroll", invalidate, true);
  };
}

export function AlbumSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const page = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (canvas && page && context) return runSnow(canvas, page, context);
  }, []);

  return <canvas className="page-snow" ref={canvasRef} aria-hidden="true" />;
}
