"use client";

import { useId, useState } from "react";
import { BODY_AREAS, getArea } from "@/lib/bodyAreas";

/* ------------------------------------------------------------------
   A clean, light outline figure drawn from smooth curves.
   - Body proportions change with sex (shoulders, waist, hips, limbs).
   - Tap zones are clipped to the real body outline, so they follow its shape.
   - Front view: the person's right is on the viewer's left. Back view: the opposite.
------------------------------------------------------------------- */

export type BodySex = "female" | "male";
type Pt = [number, number];
type View = "front" | "back";

const CX = 150;

interface Params {
  neck: number; trap: number; sh: number; chest: number; waist: number; hip: number; crotch: number;
  arm: number; thigh: number; shin: number; head: number; knee: number; ankle: number;
}

const PARAMS: Record<BodySex, Params> = {
  male: { neck: 15, trap: 37, sh: 66, chest: 55, waist: 44, hip: 50, crotch: 20, arm: 1, thigh: 25, shin: 1, head: 1, knee: 23, ankle: 21 },
  female: { neck: 12.5, trap: 30, sh: 57, chest: 48, waist: 38.5, hip: 55, crotch: 22, arm: 0.84, thigh: 27, shin: 0.9, head: 0.95, knee: 22, ankle: 20 },
};

/** Smooth closed curve through points (Catmull-Rom converted to cubic Béziers). */
function smooth(pts: Pt[]): string {
  const n = pts.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

/** Points given as [dx, y] for the right half -> full symmetric outline. */
function symmetric(right: Pt[]): Pt[] {
  const r = right.map(([dx, y]) => [CX + dx, y] as Pt);
  const l = [...right].reverse().map(([dx, y]) => [CX - dx, y] as Pt);
  return [...r, ...l];
}

/** Limb outline from a centre line of [dx, y, halfWidth]. sign = +1 viewer-right, -1 viewer-left. */
function limb(centre: [number, number, number][], sign: 1 | -1, w = 1): Pt[] {
  const X = (dx: number) => CX + sign * dx;
  const [cx0, y0, hw0] = centre[0];
  const outer = centre.map(([cx, y, hw]) => [X(cx + hw * w), y] as Pt);
  const inner = [...centre].reverse().map(([cx, y, hw]) => [X(cx - hw * w), y] as Pt);
  return [[X(cx0), y0 - hw0 * w * 0.35], ...outer, ...inner];
}

function offsetShape(origin: Pt, rel: Pt[], sign: 1 | -1, s = 1): Pt[] {
  return rel.map(([dx, dy]) => [origin[0] + sign * dx * s, origin[1] + dy * s] as Pt);
}

function buildBody(sex: BodySex) {
  const p = PARAMS[sex];
  const torso = smooth(
    symmetric([
      [p.neck, 100], [p.neck + 1, 114], [p.trap, 125], [p.sh - 10, 132], [p.sh - 2, 143], [p.sh, 160],
      [p.chest + 2, 182], [p.chest, 197], [p.chest - 3, 224], [p.waist, 256], [p.waist + 2, 276],
      [p.hip, 306], [p.hip + 0.5, 326], [p.hip - 4, 342], [p.crotch, 356], [4, 362],
    ]),
  );
  const neck = smooth(symmetric([[p.neck - 1.5, 80], [p.neck - 0.5, 102], [p.neck + 4, 124]]));
  const hs = p.head;
  const head = smooth(
    symmetric(
      ([[0, 20], [15, 23], [24.5, 36], [27, 56], [25.5, 74], [20, 90], [11, 101], [3, 105]] as Pt[]).map(
        ([dx, y]) => [dx * hs, 62 + (y - 62) * hs] as Pt,
      ),
    ),
  );

  const armCentre = (): [number, number, number][] => [
    [p.sh - 10, 138, 16], [p.sh - 5, 175, 15], [p.sh + 1, 210, 13], [p.sh + 7, 245, 11],
    [p.sh + 13, 285, 11], [p.sh + 18, 322, 9], [p.sh + 22, 352, 7],
  ];
  const legCentre = (): [number, number, number][] => {
    const top = p.hip - 22;
    return [
      [top, 326, p.thigh], [top - 1, 370, p.thigh - 2], [(top + p.knee) / 2, 415, p.thigh - 7],
      [p.knee, 448, 13.5 * p.shin], [p.knee, 470, 13 * p.shin], [p.knee, 505, 14.5 * p.shin],
      [(p.knee + p.ankle) / 2, 542, 11 * p.shin], [p.ankle, 585, 7 * p.shin],
    ];
  };
  const HAND: Pt[] = [[-7, -2], [7, -2], [10, 10], [11, 26], [8, 40], [2, 48], [-4, 46], [-7, 34], [-9, 18]];
  const FOOT: Pt[] = [[-7, -6], [7, -6], [9, 6], [13, 18], [11, 27], [-1, 30], [-11, 28], [-12, 18], [-9, 6]];

  const side = (sign: 1 | -1) => {
    const wrist = CX + sign * (p.sh + 22);
    const ankle = CX + sign * p.ankle;
    return {
      arm: smooth(limb(armCentre(), sign, p.arm)),
      hand: smooth(offsetShape([wrist + sign * 3, 352], HAND, sign, p.arm * 1.05)),
      leg: smooth(limb(legCentre(), sign)),
      foot: smooth(offsetShape([ankle, 588], FOOT, sign, sex === "female" ? 0.92 : 1)),
      ear: { cx: CX + sign * 26.5 * hs, cy: 64 },
    };
  };

  return { p, torso, neck, head, L: side(-1), R: side(1), armC: armCentre(), legC: legCentre() };
}

type Body = ReturnType<typeof buildBody>;

/** x offset of a limb centre line at height y. */
function centreAt(c: [number, number, number][], y: number): number {
  if (y <= c[0][1]) return c[0][0];
  for (let i = 1; i < c.length; i++) {
    if (y <= c[i][1]) {
      const t = (y - c[i - 1][1]) / (c[i][1] - c[i - 1][1]);
      return c[i - 1][0] + t * (c[i][0] - c[i - 1][0]);
    }
  }
  return c[c.length - 1][0];
}

/** Very light guide lines so the outline reads as front or back. */
function guides(view: View, b: Body): string[] {
  const { p } = b;
  const X = (sg: number, dx: number) => (CX + sg * dx).toFixed(1);
  const out: string[] = [];
  const both = (fn: (sg: 1 | -1) => string) => out.push(fn(-1), fn(1));
  if (view === "front") {
    both((sg) => `M${X(sg, 6)},124 Q${X(sg, 22)},119 ${X(sg, p.trap + 2)},127`);
    out.push(`M${CX - 2},262 a2,2.5 0 1,0 4,0 a2,2.5 0 1,0 -4,0`);
  } else {
    out.push(`M${CX},124 C${CX - 1},190 ${CX + 1},250 ${CX},300`);
    both((sg) => `M${X(sg, 4)},360 Q${X(sg, 22)},367 ${X(sg, p.hip - 12)},354`);
  }
  both((sg) => `M${X(sg, p.knee - 7)},${view === "front" ? 452 : 462} Q${X(sg, p.knee)},${view === "front" ? 459 : 457} ${X(sg, p.knee + 7)},${view === "front" ? 452 : 462}`);
  return out;
}

/* ---------------- Tap zones ---------------- */

type ClipKey = "body" | "torso" | "neck" | "head" | "armL" | "armR" | "legL" | "legR";
type Zone = { id: string; clip: ClipKey; dot: Pt } & (
  | { kind: "rect"; x: number; y: number; w: number; h: number }
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number }
);

function zones(view: View, b: Body): Zone[] {
  const { p } = b;
  const out: Zone[] = [];
  const band = (id: string, clip: ClipKey, half: number, y1: number, y2: number): Zone =>
    ({ id, clip, kind: "rect", x: CX - half, y: y1, w: half * 2, h: y2 - y1, dot: [CX, (y1 + y2) / 2] });
  const sideRect = (id: string, clip: ClipKey, s: 1 | -1, d1: number, d2: number, y1: number, y2: number, dotDx?: number, dotY?: number): Zone => {
    const a = CX + s * d1, c = CX + s * d2;
    const dy = dotY ?? (y1 + y2) / 2;
    let dx = dotDx;
    if (dx === undefined) dx = clip.startsWith("leg") ? centreAt(b.legC, dy) : clip.startsWith("arm") ? centreAt(b.armC, Math.min(dy, 352)) + (dy > 352 ? 3 : 0) : (d1 + d2) / 2;
    return { id, clip, kind: "rect", x: Math.min(a, c), y: y1, w: Math.abs(c - a), h: y2 - y1, dot: [CX + s * dx, dy] };
  };
  // Which body side (person's left/right) is on the viewer's left/right.
  const personSide = (s: 1 | -1) => (view === "front" ? (s < 0 ? "r" : "l") : s < 0 ? "l" : "r");
  const arm = (s: 1 | -1): ClipKey => (s < 0 ? "armL" : "armR");
  const leg = (s: 1 | -1): ClipKey => (s < 0 ? "legL" : "legR");
  const sides: (1 | -1)[] = [-1, 1];

  if (view === "front") {
    out.push(band("chest", "torso", p.chest - 6, 118, 206), band("belly", "torso", 90, 206, 282), band("pelvis", "torso", p.hip - 12, 282, 365));
    for (const s of sides) {
      const k = personSide(s);
      out.push(
        sideRect(`hip_${k}`, "body", s, p.hip - 13, p.hip + 14, 284, 352, p.hip - 6, 316),
        sideRect(`thigh_${k}`, leg(s), s, 0, 120, 352, 438),
        sideRect(`knee_${k}`, leg(s), s, 0, 120, 438, 480),
        sideRect(`leg_${k}`, leg(s), s, 0, 120, 480, 574),
        sideRect(`foot_${k}`, leg(s), s, 0, 120, 574, 640, undefined, 598),
      );
    }
  } else {
    out.push(band("upper_back", "torso", p.chest - 4, 118, 228), band("lower_back", "torso", 90, 228, 300));
    for (const s of sides) {
      const k = personSide(s);
      out.push(
        sideRect(`buttock_${k}`, "body", s, 0, p.hip + 12, 300, 372, p.hip - 26, 336),
        sideRect(`hamstring_${k}`, leg(s), s, 0, 120, 372, 446),
        sideRect(`knee_${k}`, leg(s), s, 0, 120, 446, 478),
        sideRect(`calf_${k}`, leg(s), s, 0, 120, 478, 574),
        sideRect(`foot_${k}`, leg(s), s, 0, 120, 574, 640, undefined, 598),
      );
    }
  }
  for (const s of sides) {
    const k = personSide(s);
    out.push(
      sideRect(`arm_${k}`, arm(s), s, 0, 160, 166, 350),
      sideRect(`hand_${k}`, arm(s), s, 0, 160, 350, 470, undefined, 378),
      { id: `shoulder_${k}`, clip: "body", kind: "ellipse", cx: CX + s * (p.sh - 7), cy: 148, rx: 22, ry: 25, dot: [CX + s * (p.sh - 7), 150] },
    );
  }
  out.push(
    band(view === "front" ? "neck_front" : "neck_back", "neck", 30, 92, 126),
    { ...band(view === "front" ? "head" : "head_back", "head", 40, 0, 104), dot: [CX, 58] },
  );
  return out;
}

/* ---------------- Component ---------------- */

export default function BodyMap({
  value,
  onChange,
  sex,
  onSexChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  sex: BodySex | "";
  onSexChange: (s: BodySex) => void;
}) {
  const [view, setView] = useState<View>("front");
  const [last, setLast] = useState<string>("");
  const uid = useId().replace(/:/g, "");
  const shownSex: BodySex = sex || "female";
  const b = buildBody(shownSex);

  const toggle = (id: string) => {
    const on = value.includes(id);
    onChange(on ? value.filter((v) => v !== id) : [...value, id]);
    setLast(on ? "" : id);
  };

  const parts = [b.L.leg, b.R.leg, b.L.foot, b.R.foot, b.torso, b.neck, b.head, b.L.arm, b.R.arm, b.L.hand, b.R.hand];
  const clipPaths: Record<ClipKey, string[]> = {
    body: parts,
    torso: [b.torso],
    neck: [b.neck],
    head: [b.head],
    armL: [b.L.arm, b.L.hand],
    armR: [b.R.arm, b.R.hand],
    legL: [b.L.leg, b.L.foot],
    legR: [b.R.leg, b.R.foot],
  };
  const id = (k: string) => `${uid}-${k}`;
  const zoneList = zones(view, b);

  return (
    <div className="bodymap">
      <div className="bm-controls">
        <div className="seg" role="group" aria-label="Body type">
          <button type="button" aria-pressed={sex === "female"} onClick={() => onSexChange("female")}>Female</button>
          <button type="button" aria-pressed={sex === "male"} onClick={() => onSexChange("male")}>Male</button>
        </div>
        <div className="seg" role="group" aria-label="Body side">
          <button type="button" aria-pressed={view === "front"} onClick={() => setView("front")}>Front</button>
          <button type="button" aria-pressed={view === "back"} onClick={() => setView("back")}>Back</button>
        </div>
      </div>

      <div className="bm-stage">
        <span className="bm-side-label left">{view === "front" ? "Right" : "Left"}</span>
        <span className="bm-side-label right">{view === "front" ? "Left" : "Right"}</span>
        <svg viewBox="0 0 300 650" role="group" aria-label={`${shownSex} body, ${view} view`} key={`${shownSex}-${view}`} className="bm-svg">
          <defs>
            <radialGradient id={id("halo")}>
              <stop offset="0" stopColor="var(--bm-pain)" stopOpacity="0.38" />
              <stop offset="0.55" stopColor="var(--bm-pain)" stopOpacity="0.14" />
              <stop offset="1" stopColor="var(--bm-pain)" stopOpacity="0" />
            </radialGradient>
            {(Object.keys(clipPaths) as ClipKey[]).map((k) => (
              <clipPath id={id(`clip-${k}`)} key={k}>
                {clipPaths[k].map((d, i) => <path d={d} key={i} />)}
              </clipPath>
            ))}
          </defs>

          {/* outline pass, then fill pass -> one clean silhouette with a single soft outline */}
          <g fill="none" stroke="var(--bm-line)" strokeWidth={2.4} strokeLinejoin="round">
            {parts.map((d, i) => <path d={d} key={i} />)}
            <ellipse cx={b.L.ear.cx} cy={b.L.ear.cy} rx={4.5} ry={8} />
            <ellipse cx={b.R.ear.cx} cy={b.R.ear.cy} rx={4.5} ry={8} />
          </g>
          <g fill="var(--bm-fill)">
            <ellipse cx={b.L.ear.cx} cy={b.L.ear.cy} rx={4.5} ry={8} />
            <ellipse cx={b.R.ear.cx} cy={b.R.ear.cy} rx={4.5} ry={8} />
            {parts.map((d, i) => <path d={d} key={i} />)}
          </g>
          {/* a few very light guide lines (collarbones, spine, knees) */}
          <g fill="none" stroke="var(--bm-line)" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" pointerEvents="none">
            {guides(view, b).map((d, i) => <path d={d} key={i} />)}
          </g>

          {/* soft round halo around each chosen area, kept inside the body outline */}
          <g clipPath={`url(#${id("clip-body")})`} pointerEvents="none">
            {zoneList.filter((z) => value.includes(z.id)).map((z) => (
              <circle key={z.id} cx={z.dot[0]} cy={z.dot[1]} r={30} fill={`url(#${id("halo")})`} />
            ))}
          </g>
          {/* marker dot on each chosen area */}
          <g pointerEvents="none">
            {zoneList.filter((z) => value.includes(z.id)).map((z) => (
              <g key={z.id} className="bm-dot">
                <circle cx={z.dot[0]} cy={z.dot[1]} r={11} fill="var(--bm-pain)" fillOpacity={0.22} className="bm-ring" />
                <circle cx={z.dot[0]} cy={z.dot[1]} r={6.5} fill="var(--bm-pain)" stroke="#fff" strokeWidth={2.5} />
              </g>
            ))}
          </g>

          {/* tap zones */}
          <g>
            {zoneList.map((z) => {
              const area = getArea(z.id);
              if (!area) return null;
              const on = value.includes(z.id);
              const common = {
                className: `zone${on ? " on" : ""}`,
                clipPath: `url(#${id(`clip-${z.clip}`)})`,
                fill: "rgba(255,255,255,0)",
                role: "button",
                tabIndex: 0,
                "aria-label": area.label,
                "aria-pressed": on,
                onClick: () => toggle(z.id),
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(z.id);
                  }
                },
              };
              return (
                <g key={z.id}>
                  {z.kind === "rect" ? (
                    <rect x={z.x} y={z.y} width={z.w} height={z.h} {...common} />
                  ) : (
                    <ellipse cx={z.cx} cy={z.cy} rx={z.rx} ry={z.ry} {...common} />
                  )}
                  <title>{area.label}</title>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <p className="hint bm-status" aria-live="polite">
        {last ? `${getArea(last)?.label} added` : value.length ? "Tap again to remove an area." : "Tap every place that hurts. You can choose more than one."}
      </p>
      <div className="chips">
        {value.map((v) => (
          <button type="button" key={v} className="chip" onClick={() => toggle(v)} aria-label={`Remove ${getArea(v)?.label}`}>
            {getArea(v)?.label} ✕
          </button>
        ))}
      </div>
      <details className="list-pick">
        <summary>Can&apos;t find it? Choose from a list</summary>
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

/** Still, non-tappable figure used as an illustration (e.g. on the home page). */
export function BodyFigure({ sex = "female", dots = [], active, className }: { sex?: BodySex; dots?: string[]; active?: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const b = buildBody(sex);
  const parts = [b.L.leg, b.R.leg, b.L.foot, b.R.foot, b.torso, b.neck, b.head, b.L.arm, b.R.arm, b.L.hand, b.R.hand];
  const marks = zones("front", b).filter((z) => dots.includes(z.id));
  const id = (k: string) => `${uid}-${k}`;
  return (
    <svg viewBox="0 0 300 650" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id("halo")}>
          <stop offset="0" stopColor="var(--bm-pain)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--bm-pain)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("fade")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.55" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id("mask")}>
          <rect width="300" height="650" fill={`url(#${id("fade")})`} />
        </mask>
      </defs>
      <g>
        <g fill="none" stroke="var(--bm-line)" strokeWidth={2.4} strokeLinejoin="round">
          {parts.map((d, i) => <path d={d} key={i} />)}
        </g>
        <g fill="var(--bm-fill)">{parts.map((d, i) => <path d={d} key={i} />)}</g>
        <g fill="none" stroke="var(--bm-line)" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round">
          {guides("front", b).map((d, i) => <path d={d} key={i} />)}
        </g>
      </g>
      {marks.map((z) => {
        const on = active === undefined || active === z.id;
        return (
          <g key={z.id} className={`fig-dot${on ? " on" : ""}`}>
            {on && <circle cx={z.dot[0]} cy={z.dot[1]} r={34} fill={`url(#${id("halo")})`} className="fig-halo" />}
            {on && <circle cx={z.dot[0]} cy={z.dot[1]} r={11} fill="var(--bm-pain)" fillOpacity={0.22} className="bm-ring" />}
            <circle cx={z.dot[0]} cy={z.dot[1]} r={on ? 7 : 4.5} fill="var(--bm-pain)" fillOpacity={on ? 1 : 0.45}
              stroke="#fff" strokeWidth={on ? 2.5 : 1.5} className="fig-core" />
          </g>
        );
      })}
    </svg>
  );
}

/** Marker position (in the 300×650 drawing) for every tap zone. */
export function zoneDots(sex: BodySex, view: "front" | "back" = "front"): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const z of zones(view, buildBody(sex))) out[z.id] = z.dot;
  return out;
}
