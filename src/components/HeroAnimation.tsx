"use client";

import { useEffect, useState } from "react";
import { BodyFigure, zoneDots, type BodySex } from "./BodyMap";

type Spot = { area: string; label: string; hint: string };

// Pain spots the hero cycles through. Front view only, so every dot sits on a visible body part.
const LOOP: { sex: BodySex; spots: Spot[] }[] = [
  {
    sex: "female",
    spots: [
      { area: "head", label: "Headache", hint: "Doctor" },
      { area: "neck_front", label: "Neck pain", hint: "Physio" },
      { area: "pelvis", label: "Period pain", hint: "Doctor + relief" },
      { area: "knee_l", label: "Knee pain", hint: "Physio" },
      { area: "hand_r", label: "Wrist pain", hint: "Physio" },
    ],
  },
  {
    sex: "male",
    spots: [
      { area: "shoulder_r", label: "Shoulder pain", hint: "Physio" },
      { area: "belly", label: "Stomach pain", hint: "Doctor" },
      { area: "hip_l", label: "Hip pain", hint: "Physio" },
      { area: "foot_r", label: "Ankle sprain", hint: "Physio" },
      { area: "arm_l", label: "Elbow pain", hint: "Physio" },
    ],
  },
];

const H = 340; // figure height in px
const W = (H * 300) / 650;

export default function HeroAnimation() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setInterval(() => setTick((n) => n + 1), reduce ? 4000 : 2200);
    return () => clearInterval(t);
  }, []);

  const total = LOOP.reduce((s, l) => s + l.spots.length, 0);
  let i = tick % total;
  let group = 0;
  while (i >= LOOP[group].spots.length) {
    i -= LOOP[group].spots.length;
    group++;
  }
  const { sex, spots } = LOOP[group];
  const spot = spots[i];
  const dots = zoneDots(sex);
  const [x, y] = dots[spot.area];
  const left = x < 150; // callout goes on the side of the dot
  const px = (x / 300) * W;
  const py = (y / 650) * H;

  return (
    <div className="hero-anim" aria-label="Illustration: a body figure showing common places people feel pain" role="img">
      <div className="hero-anim-stage" style={{ width: W, height: H }}>
        <BodyFigure key={sex} sex={sex} dots={spots.map((s) => s.area)} active={spot.area} className="hero-anim-figure" />
        <div
          key={`${sex}-${spot.area}`}
          className={`hero-callout ${left ? "to-left" : "to-right"}`}
          style={{ top: py, ...(left ? { right: W - px + 18 } : { left: px + 18 }) }}
        >
          <span className="hero-callout-label">{spot.label}</span>
          <span className="hero-callout-hint">→ {spot.hint}</span>
        </div>
      </div>
      <div className="hero-anim-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, k) => <span key={k} className={k === tick % total ? "on" : ""} />)}
      </div>
    </div>
  );
}
