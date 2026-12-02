"use client";

import { useState } from "react";
import { BODY_AREAS, getArea } from "@/lib/bodyAreas";

type Shape =
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; r?: number };

// Front view: the person's right side is on the viewer's left.
const FRONT: Record<string, Shape> = {
  head: { kind: "ellipse", cx: 100, cy: 34, rx: 22, ry: 27 },
  neck_front: { kind: "rect", x: 89, y: 60, w: 22, h: 16, r: 4 },
  shoulder_r: { kind: "ellipse", cx: 60, cy: 88, rx: 15, ry: 13 },
  shoulder_l: { kind: "ellipse", cx: 140, cy: 88, rx: 15, ry: 13 },
  chest: { kind: "rect", x: 74, y: 78, w: 52, h: 44, r: 8 },
  arm_r: { kind: "rect", x: 41, y: 102, w: 18, h: 80, r: 9 },
  arm_l: { kind: "rect", x: 141, y: 102, w: 18, h: 80, r: 9 },
  hand_r: { kind: "ellipse", cx: 49, cy: 199, rx: 11, ry: 16 },
  hand_l: { kind: "ellipse", cx: 151, cy: 199, rx: 11, ry: 16 },
  belly: { kind: "rect", x: 75, y: 124, w: 50, h: 36, r: 6 },
  pelvis: { kind: "rect", x: 75, y: 162, w: 50, h: 26, r: 6 },
  hip_r: { kind: "ellipse", cx: 74, cy: 190, rx: 10, ry: 13 },
  hip_l: { kind: "ellipse", cx: 126, cy: 190, rx: 10, ry: 13 },
  thigh_r: { kind: "rect", x: 75, y: 205, w: 23, h: 72, r: 10 },
  thigh_l: { kind: "rect", x: 102, y: 205, w: 23, h: 72, r: 10 },
  knee_r: { kind: "ellipse", cx: 86, cy: 292, rx: 13, ry: 13 },
  knee_l: { kind: "ellipse", cx: 114, cy: 292, rx: 13, ry: 13 },
  leg_r: { kind: "rect", x: 77, y: 307, w: 19, h: 70, r: 9 },
  leg_l: { kind: "rect", x: 104, y: 307, w: 19, h: 70, r: 9 },
  foot_r: { kind: "ellipse", cx: 84, cy: 390, rx: 14, ry: 10 },
  foot_l: { kind: "ellipse", cx: 116, cy: 390, rx: 14, ry: 10 },
};

// Back view: the person's left side is on the viewer's left.
const BACK: Record<string, Shape> = {
  head_back: { kind: "ellipse", cx: 100, cy: 34, rx: 22, ry: 27 },
  neck_back: { kind: "rect", x: 89, y: 60, w: 22, h: 16, r: 4 },
  upper_back: { kind: "rect", x: 64, y: 78, w: 72, h: 56, r: 10 },
  lower_back: { kind: "rect", x: 72, y: 136, w: 56, h: 40, r: 6 },
  buttock_l: { kind: "rect", x: 73, y: 178, w: 26, h: 32, r: 11 },
  buttock_r: { kind: "rect", x: 101, y: 178, w: 26, h: 32, r: 11 },
  hamstring_l: { kind: "rect", x: 75, y: 212, w: 23, h: 72, r: 10 },
  hamstring_r: { kind: "rect", x: 102, y: 212, w: 23, h: 72, r: 10 },
  calf_l: { kind: "rect", x: 77, y: 290, w: 19, h: 86, r: 9 },
  calf_r: { kind: "rect", x: 104, y: 290, w: 19, h: 86, r: 9 },
};

const BACK_DECO: Shape[] = [
  { kind: "rect", x: 41, y: 86, w: 20, h: 96, r: 10 },
  { kind: "rect", x: 139, y: 86, w: 20, h: 96, r: 10 },
  { kind: "ellipse", cx: 49, cy: 199, rx: 11, ry: 16 },
  { kind: "ellipse", cx: 151, cy: 199, rx: 11, ry: 16 },
  { kind: "ellipse", cx: 86, cy: 390, rx: 14, ry: 10 },
  { kind: "ellipse", cx: 114, cy: 390, rx: 14, ry: 10 },
];

function renderShape(s: Shape, props: React.SVGProps<SVGElement>) {
  if (s.kind === "ellipse") {
    return <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...(props as React.SVGProps<SVGEllipseElement>)} />;
  }
  return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} {...(props as React.SVGProps<SVGRectElement>)} />;
}

export default function BodyMap({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [side, setSide] = useState<"front" | "back">("front");
  const shapes = side === "front" ? FRONT : BACK;

  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);

  return (
    <div className="bodymap">
      <div className="seg" role="group" aria-label="Body side">
        <button type="button" aria-pressed={side === "front"} onClick={() => setSide("front")}>Front</button>
        <button type="button" aria-pressed={side === "back"} onClick={() => setSide("back")}>Back</button>
      </div>
      <svg viewBox="0 0 200 410" role="group" aria-label={`Body map, ${side} view`}>
        {side === "back" && BACK_DECO.map((s, i) => <g key={i}>{renderShape(s, { className: "deco" })}</g>)}
        {Object.entries(shapes).map(([id, s]) => {
          const area = getArea(id)!;
          const on = value.includes(id);
          return (
            <g key={id}>
              {renderShape(s, {
                className: `region${on ? " on" : ""}`,
                role: "button",
                tabIndex: 0,
                "aria-label": area.label,
                "aria-pressed": on,
                onClick: () => toggle(id),
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(id);
                  }
                },
              } as React.SVGProps<SVGElement>)}
              <title>{area.label}</title>
            </g>
          );
        })}
      </svg>
      <p className="hint" style={{ textAlign: "center" }}>
        Tap every place that hurts. {side === "front" ? "Tap Back to see your back." : ""}
      </p>
      <div className="chips">
        {value.map((id) => (
          <button type="button" key={id} className="chip" onClick={() => toggle(id)} aria-label={`Remove ${getArea(id)?.label}`}>
            {getArea(id)?.label} ✕
          </button>
        ))}
      </div>
      <details style={{ width: "100%" }}>
        <summary className="hint">Can&apos;t find it? Choose from a list</summary>
        <div className="options two">
          {BODY_AREAS.map((a) => (
            <button type="button" key={a.id} className="opt" aria-pressed={value.includes(a.id)} onClick={() => toggle(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
