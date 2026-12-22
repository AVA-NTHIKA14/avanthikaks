"use client";

import { useEffect, useState } from "react";

// Measurement overlay for the "Show grid" toggle. It reads real element positions from the DOM,
// so the numbers shown are the sizes and gaps the browser actually renders.

type Box = { id: string; label: string; x: number; y: number; w: number; h: number };
type Gap = { id: string; x: number; y: number; length: number; horizontal: boolean };

const TARGETS: { selector: string; label: string; all?: boolean }[] = [
  { selector: ".system-panel", label: "Top bar" },
  { selector: ".desktop-launcher", label: "Launcher" },
  { selector: ".desktop-dock", label: "Dock" },
  { selector: ".desktop-window", label: "Window" },
  { selector: ".desktop-widget", label: "Widget", all: true },
  { selector: ".desktop-assistant__figure", label: "Mascot" },
];

function measure(): { boxes: Box[]; gaps: Gap[] } {
  const env = document.querySelector<HTMLElement>(".desktop-environment");
  if (!env) return { boxes: [], gaps: [] };
  const base = env.getBoundingClientRect();
  const boxes: Box[] = [];
  TARGETS.forEach((target) => {
    const nodes = target.all
      ? Array.from(document.querySelectorAll<HTMLElement>(target.selector))
      : [document.querySelector<HTMLElement>(target.selector)].filter((n): n is HTMLElement => n !== null);
    nodes.forEach((node, index) => {
      const r = node.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      boxes.push({
        id: `${target.label}-${index}`,
        label: target.label,
        x: r.left - base.left,
        y: r.top - base.top,
        w: r.width,
        h: r.height,
      });
    });
  });

  const gaps: Gap[] = [];
  const win = boxes.find((b) => b.label === "Window");
  if (win) {
    const midX = win.x + win.w / 2;
    const midY = win.y + win.h / 2;
    boxes.forEach((other) => {
      if (other.label === "Window" || other.label === "Mascot") return;
      // Horizontal gap: the other box sits to the left or right of the window and overlaps it vertically.
      const overlapsVertically = other.y < win.y + win.h && other.y + other.h > win.y;
      const overlapsHorizontally = other.x < win.x + win.w && other.x + other.w > win.x;
      if (overlapsVertically) {
        if (other.x + other.w <= win.x) {
          gaps.push({ id: `${other.id}-left`, x: other.x + other.w, y: midY, length: win.x - (other.x + other.w), horizontal: true });
        } else if (other.x >= win.x + win.w) {
          gaps.push({ id: `${other.id}-right`, x: win.x + win.w, y: midY, length: other.x - (win.x + win.w), horizontal: true });
        }
      }
      if (overlapsHorizontally) {
        if (other.y + other.h <= win.y) {
          gaps.push({ id: `${other.id}-above`, x: midX, y: other.y + other.h, length: win.y - (other.y + other.h), horizontal: false });
        } else if (other.y >= win.y + win.h) {
          gaps.push({ id: `${other.id}-below`, x: midX, y: win.y + win.h, length: other.y - (win.y + win.h), horizontal: false });
        }
      }
    });
  }
  return {
    boxes,
    gaps: gaps.filter((g) => g.length > 0.5).map((g) => ({ ...g, length: Math.round(g.length) })),
  };
}

export default function DesignGrid({ enabled, refreshKey }: { enabled: boolean; refreshKey: string }) {
  const [layout, setLayout] = useState<{ boxes: Box[]; gaps: Gap[] }>({ boxes: [], gaps: [] });

  useEffect(() => {
    if (!enabled) return;
    const update = () => setLayout(measure());
    update();
    // Windows animate in over ~220ms, so measure again once they settle.
    const settle = window.setTimeout(update, 260);
    window.addEventListener("resize", update);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", update);
    };
  }, [enabled, refreshKey]);

  if (!enabled) return null;

  return (
    <div className="design-grid" aria-hidden="true">
      {layout.boxes.map((box) => (
        <div
          key={box.id}
          className={`design-grid__box${box.y < 72 ? " is-label-below" : ""}`}
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
        >
          <span className="design-grid__label">{box.label} · {Math.round(box.w)} × {Math.round(box.h)}</span>
        </div>
      ))}
      {layout.gaps.map((gap) => {
        const onGrid = gap.length % 4 === 0;
        return (
          <div
            key={gap.id}
            className={`design-grid__gap${gap.horizontal ? " design-grid__gap--h" : " design-grid__gap--v"}${onGrid ? "" : " is-off-grid"}`}
            style={gap.horizontal
              ? { left: gap.x, top: gap.y, width: gap.length }
              : { left: gap.x, top: gap.y, height: gap.length }}
          >
            <span>{gap.length}px{onGrid ? "" : " · off 4px grid"}</span>
          </div>
        );
      })}
    </div>
  );
}
